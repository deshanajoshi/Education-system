import cron from 'node-cron';
import axios from 'axios';
import Student from '../models/Student';
import Attendance from '../models/Attendance';
import Mark from '../models/Mark';

/**
 * Fires a POST request to the n8n webhook URL with the provided payload.
 * If N8N_WEBHOOK_URL is not set in .env, falls back to a console warning.
 */
const triggerN8nWebhook = async (payload: object) => {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn('[n8n] N8N_WEBHOOK_URL is not configured. Logging payload locally:', JSON.stringify(payload));
    return;
  }
  try {
    await axios.post(webhookUrl, payload, { timeout: 5000 });
    console.log('[n8n] ✅ Webhook triggered successfully.');
  } catch (err: any) {
    // Don't crash the server if n8n is offline
    console.warn('[n8n] ⚠️ Webhook request failed (is n8n running?):', err.message);
  }
};

export const startCronJobs = () => {

  // ─────────────────────────────────────────────────────────────
  // 1. Daily Attendance Alert & n8n Webhook (runs every day at 5PM)
  // ─────────────────────────────────────────────────────────────
  cron.schedule('0 17 * * *', async () => {
    console.log('[CRON] 🕒 Running daily attendance threshold check...');
    try {
      const students = await Student.find({ isArchived: false });
      const lowAttendanceStudents: any[] = [];

      for (const s of students) {
        const records = await Attendance.find({ studentId: s._id });
        if (records.length === 0) continue;

        const presentCount = records.filter(r => r.status.toLowerCase() === 'present').length;
        const rate = (presentCount / records.length) * 100;

        if (rate < 75) {
          console.warn(`[ALERT] ⚠️  ${s.name} (${s.rollNo}) — Attendance: ${rate.toFixed(1)}%`);
          lowAttendanceStudents.push({
            name: s.name,
            rollNo: s.rollNo,
            parentContact: s.parentContact || 'N/A',
            attendanceRate: parseFloat(rate.toFixed(1)),
          });
        }
      }

      // Fire n8n webhook with the full JSON payload of at-risk students
      if (lowAttendanceStudents.length > 0) {
        await triggerN8nWebhook({
          event: 'LOW_ATTENDANCE_ALERT',
          timestamp: new Date().toISOString(),
          totalAtRisk: lowAttendanceStudents.length,
          students: lowAttendanceStudents,
        });
      }

      console.log(`[CRON] ✅ Daily check done. ${lowAttendanceStudents.length} student(s) flagged.`);
    } catch (error) {
      console.error('[CRON ERROR] Daily attendance job:', error);
    }
  });

  // ─────────────────────────────────────────────────────────────
  // 2. Weekly Performance Summary (runs every Sunday at midnight)
  // ─────────────────────────────────────────────────────────────
  cron.schedule('0 0 * * 0', async () => {
    console.log('[CRON] 📊 Generating Weekly Performance Summary...');
    try {
      const marks = await Mark.find({});
      if (marks.length === 0) {
        console.log('[CRON] No marks found for summary.');
        return;
      }

      const avg = marks.reduce(
        (sum, m) => sum + (m.marks / ((m as any).totalMarks || 100)) * 100, 0
      ) / marks.length;

      const summary = {
        event: 'WEEKLY_PERFORMANCE_SUMMARY',
        timestamp: new Date().toISOString(),
        globalAveragePct: parseFloat(avg.toFixed(1)),
        totalMarkEntries: marks.length,
      };

      console.log(`[TERM SUMMARY] 📈 Global weekly average: ${summary.globalAveragePct}%`);

      // Trigger n8n weekly summary webhook
      await triggerN8nWebhook(summary);
    } catch (error) {
      console.error('[CRON ERROR] Weekly summary job:', error);
    }
  });

  // ─────────────────────────────────────────────────────────────
  // 3. End-of-Term Report Freeze (runs on June 1st and Dec 1st)
  // ─────────────────────────────────────────────────────────────
  cron.schedule('0 0 1 6,12 *', async () => {
    console.log('[CRON] 🎓 END OF TERM: Preparing to freeze report cards...');
    try {
      const students = await Student.find({ isArchived: false });

      await triggerN8nWebhook({
        event: 'END_OF_TERM_REPORT_GENERATION',
        timestamp: new Date().toISOString(),
        totalStudents: students.length,
        message: `Trigger bulk PDF generation for ${students.length} students.`,
        studentIds: students.map(s => s._id.toString()),
      });

      console.log(`[TERM] 📬 End-of-term webhook fired for ${students.length} students.`);
    } catch (error) {
      console.error('[CRON ERROR] End-of-term job:', error);
    }
  });

  console.log('[SYSTEM] 🤖 Cron Automation Jobs initialized. n8n webhook engine ready.');
};
