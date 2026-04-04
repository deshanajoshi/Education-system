import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import School from '../models/School';
import Student from '../models/Student';
import Attendance from '../models/Attendance';
import Mark from '../models/Mark';
import Timetable from '../models/Timetable';

dotenv.config();

const seedDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/Education';
    await mongoose.connect(uri);
    console.log('✅ Connected to DB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await School.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    await Mark.deleteMany({});
    await Timetable.deleteMany({});

    console.log('🗑️  Cleared existing data.');

    // 1. Create Default School
    const school = await School.create({
      name: 'Springfield High School',
      code: 'SHS2024',
      email: 'admin@springfield.edu',
      phone: '+1234567890',
      address: '123 Main St, Springfield',
      subscription: {
        plan: 'pro',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        isActive: true
      },
      isActive: true
    });

    console.log('🏫 Created School:', school.name);

    // 2. Create Users
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const teacherPassword = await bcrypt.hash('teacher123', salt);

    const admin = await User.create({
      name: 'Vijay Admin',
      email: 'vijay@gmail.com',
      passwordHash: adminPassword,
      role: 'Admin',
      schoolId: school._id
    });

    const teacher = await User.create({
      name: 'Sumit Teacher',
      email: 'sumit@gmail.com',
      passwordHash: teacherPassword,
      role: 'Teacher',
      schoolId: school._id
    });

    console.log('👥 Created Users.');

    // 3. Create Students
    const studentNames = ['Alice Smith', 'Bob Johnson', 'Charlie Brown', 'Diana Prince', 'Eve Adams'];
    const students = [];

    for (let i = 0; i < studentNames.length; i++) {
      const student = await Student.create({
        schoolId: school._id,
        name: studentNames[i],
        rollNo: `CS2024-${i + 1}00`,
        studentClass: '10',
        section: 'A',
        dob: '2008-05-14',
        parentContact: '555-010' + i,
        admissionDate: new Date(),
        admissionStatus: 'approved'
      });
      students.push(student);
    }

    console.log('🎓 Created Students.');

    // 4. Create Attendance (last 7 days)
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      date.setHours(0, 0, 0, 0);

      for (const student of students) {
        const status = Math.random() > 0.15 ? 'Present' : 'Absent';
        await Attendance.create({
          schoolId: school._id,
          studentId: student._id,
          date,
          status,
          studentClass: student.studentClass,
          section: student.section,
          markedBy: teacher._id
        });
      }
    }

    console.log('✅ Created Attendance.');

    // 5. Create Marks
    const subjects = ['Mathematics', 'Science', 'English'];
    for (const student of students) {
      for (const subject of subjects) {
        const score = Math.floor(Math.random() * 41) + 60;
        await Mark.create({
          schoolId: school._id,
          studentId: student._id,
          subject,
          marks: score,
          totalMarks: 100,
          examType: 'midterm'
        });
      }
    }

    console.log('📝 Created Marks.');

    // 6. Create Timetable
    const days = ['Monday', 'Tuesday', 'Wednesday'];
    const slots = ['09:00-10:00', '10:00-11:00'];

    for (const day of days) {
      for (const slot of slots) {
        const subject = subjects[Math.floor(Math.random() * subjects.length)];
        await Timetable.create({
          schoolId: school._id,
          studentClass: '10',
          section: 'A',
          day,
          timeSlot: slot,
          subject,
          teacherId: teacher._id
        });
      }
    }

    console.log('📅 Created Timetable.');
    console.log('\n🎉 Seeding complete!');
    console.log('\n🔐 Login: vijay@gmail.com / admin123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
