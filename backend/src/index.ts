import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import studentRoutes from './routes/student.routes';
import attendanceRoutes from './routes/attendance.routes';
import markRoutes from './routes/mark.routes';
import timetableRoutes from './routes/timetable.routes';
import dashboardRoutes from './routes/dashboard.routes';
import reportRoutes from './routes/report.routes';
import notificationRoutes from './routes/notification.routes';
import schoolRoutes from './routes/school.routes';
import teacherRoutes from './routes/teacher.routes';
import examRoutes from './routes/exam.routes';
import { startCronJobs } from './jobs/cron';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',  // Vite dev server
    'http://localhost:8080',  // Frontend dev server
    process.env.FRONTEND_URL || '',
    process.env.FRONTEND_NETWORK_URL || '',
  ].filter(Boolean),
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/marks', markRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/schools', schoolRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/exams', examRoutes);

app.get('/api/health', (_req: Request, res: Response) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'][dbState] || 'unknown';
  res.json({
    message: 'EduFlow server is running.',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

// Database connection — non-fatal so server starts even without MongoDB
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('[DB] MONGO_URI not set. Skipping database connection.');
    return;
  }
  try {
    const conn = await mongoose.connect(uri);
    console.log(`[DB] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`[DB] Connection failed: ${error.message}`);
      console.warn('[DB] Server continuing without database. API routes requiring DB will return errors.');
    } else {
      console.error('[DB] Unknown connection error');
    }
    // Do NOT call process.exit(1) — let the server keep running
  }
};

// Start server first, then connect DB
app.listen(PORT, async () => {
  console.log(`[Server] EduFlow backend running on http://localhost:${PORT}`);
  await connectDB();
  startCronJobs();
  console.log('[Jobs] Cron jobs scheduled.');
});
