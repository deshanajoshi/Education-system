import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Student from '../models/Student';
import Attendance from '../models/Attendance';
import Mark from '../models/Mark';
import Timetable from '../models/Timetable';

dotenv.config();

const seedDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eduflow';
    await mongoose.connect(uri);
    console.log('Connected to DB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    await Mark.deleteMany({});
    await Timetable.deleteMany({});

    console.log('Cleared existing data.');

    // 1. Create Users
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const teacherPassword = await bcrypt.hash('teacher123', salt);

    const admin = await User.create({
      name: 'Admin User',
      email: 'vijay@gmail.com',
      passwordHash: adminPassword,
      role: 'Admin'
    });

    const teacher = await User.create({
      name: 'John Doe',
      email: 'sumit@gmail.com',
      passwordHash: teacherPassword,
      role: 'Teacher'
    });

    console.log('Created Users.');

    // 2. Create Students
    const studentNames = ['Alice Smith', 'Bob Johnson', 'Charlie Brown', 'Diana Prince', 'Eve Adams'];
    const students = [];

    for (let i = 0; i < studentNames.length; i++) {
      const student = await Student.create({
        name: studentNames[i],
        rollNo: `CS2024-${i + 1}00`,
        studentClass: '10',
        section: 'A',
        dob: '2008-05-14',
        parentContact: '555-010' + i
      });
      students.push(student);
    }

    console.log('Created Students.');

    // 3. Create Attendance (last 7 days)
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      for (const student of students) {
        // slightly random attendance
        const status = Math.random() > 0.15 ? 'Present' : 'Absent';
        await Attendance.create({
          studentId: student._id,
          date,
          status,
          studentClass: student.studentClass,
          section: student.section
        });
      }
    }

    console.log('Created Attendance.');

    // 4. Create Marks
    const subjects = ['Mathematics', 'Science', 'English'];
    for (const student of students) {
      for (const subject of subjects) {
        // random score between 60 and 100
        const score = Math.floor(Math.random() * 41) + 60;
        let grade = 'A';
        if (score < 70) grade = 'C';
        else if (score < 85) grade = 'B';

        await Mark.create({
          studentId: student._id,
          subject,
          marks: score,
          totalMarks: 100,
          grade,
          examType: 'midterm'
        });
      }
    }

    console.log('Created Marks.');

    // 5. Create Timetable
    const days = ['Monday', 'Tuesday', 'Wednesday'];
    const slots = ['09:00-10:00', '10:00-11:00'];

    for (const day of days) {
      for (const slot of slots) {
        const subject = subjects[Math.floor(Math.random() * subjects.length)];
        await Timetable.create({
          studentClass: '10',
          section: 'A',
          day,
          timeSlot: slot,
          subject,
          teacherId: teacher._id
        });
      }
    }

    console.log('Created Timetable.');
    console.log('Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
