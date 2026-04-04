import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import School from '../models/School';
import Student from '../models/Student';
import Attendance from '../models/Attendance';
import Mark from '../models/Mark';
import Timetable from '../models/Timetable';
import Teacher from '../models/Teacher';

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
    await Teacher.deleteMany({});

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
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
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

    const teacher1 = await User.create({
      name: 'Sumit Teacher',
      email: 'sumit@gmail.com',
      passwordHash: teacherPassword,
      role: 'Teacher',
      schoolId: school._id
    });

    const teacher2 = await User.create({
      name: 'Kunj Teacher',
      email: 'kunj@gmail.com',
      passwordHash: teacherPassword,
      role: 'Teacher',
      schoolId: school._id
    });

    console.log('👥 Created Users (Admin + 2 Teachers)');

    // 3. Create Teacher Profiles
    const teacherProfile1 = await Teacher.create({
      schoolId: school._id,
      userId: teacher1._id,
      employeeId: 'EMP001',
      department: 'Mathematics',
      subjects: ['Mathematics', 'Physics'],
      classes: [
        { class: '10', section: 'A' },
        { class: '10', section: 'B' }
      ],
      joiningDate: new Date(),
      workload: {
        totalClasses: 10,
        totalHours: 15
      },
      isActive: true
    });

    const teacherProfile2 = await Teacher.create({
      schoolId: school._id,
      userId: teacher2._id,
      employeeId: 'EMP002',
      department: 'Science',
      subjects: ['Science', 'English'],
      classes: [
        { class: '10', section: 'A' }
      ],
      joiningDate: new Date(),
      workload: {
        totalClasses: 8,
        totalHours: 12
      },
      isActive: true
    });

    console.log('👨‍🏫 Created Teacher Profiles');

    // 4. Create Students
    const studentNames = [
      'Alice Smith', 'Bob Johnson', 'Charlie Brown', 'Diana Prince', 'Eve Adams',
      'Frank Miller', 'Grace Lee', 'Henry Wilson', 'Ivy Chen', 'Jack Davis'
    ];
    const students = [];

    for (let i = 0; i < studentNames.length; i++) {
      const student = await Student.create({
        schoolId: school._id,
        name: studentNames[i],
        rollNo: `${101 + i}`,
        studentClass: '10',
        section: 'A',
        dob: '2010-05-14',
        parentContact: `+1234567${String(i).padStart(3, '0')}`,
        admissionDate: new Date(),
        admissionStatus: 'approved',
        isArchived: false
      });
      students.push(student);
    }

    console.log(`🎓 Created ${students.length} Students`);

    // 5. Create Attendance (last 7 days)
    const today = new Date();
    let attendanceCount = 0;
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      date.setHours(0, 0, 0, 0);

      for (const student of students) {
        // 85% attendance rate
        const status = Math.random() > 0.15 ? 'Present' : (Math.random() > 0.5 ? 'Absent' : 'Late');
        await Attendance.create({
          schoolId: school._id,
          studentId: student._id,
          date,
          status,
          studentClass: student.studentClass,
          section: student.section,
          markedBy: teacher1._id
        });
        attendanceCount++;
      }
    }

    console.log(`✅ Created ${attendanceCount} Attendance records`);

    // 6. Create Marks
    const subjects = ['Mathematics', 'Science', 'English', 'Physics', 'Chemistry'];
    let marksCount = 0;

    for (const student of students) {
      for (const subject of subjects) {
        // Random score between 60 and 100
        const marks = Math.floor(Math.random() * 41) + 60;
        await Mark.create({
          schoolId: school._id,
          studentId: student._id,
          subject,
          marks,
          totalMarks: 100,
          examType: 'midterm'
          // grade will be auto-calculated by pre-save hook
        });
        marksCount++;
      }
    }

    console.log(`📝 Created ${marksCount} Marks`);

    // 7. Create Timetable
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const slots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '14:00-15:00'];
    let timetableCount = 0;

    for (const day of days) {
      for (let i = 0; i < slots.length; i++) {
        const subject = subjects[i % subjects.length];
        const teacherId = i % 2 === 0 ? teacher1._id : teacher2._id;
        
        await Timetable.create({
          schoolId: school._id,
          studentClass: '10',
          section: 'A',
          day,
          timeSlot: slots[i],
          subject,
          teacherId,
          conflictDetected: false
        });
        timetableCount++;
      }
    }

    console.log(`📅 Created ${timetableCount} Timetable entries`);

    console.log('\n🎉 Seeding complete!');
    console.log('\n📊 Summary:');
    console.log(`   Schools: 1`);
    console.log(`   Users: 3 (1 Admin, 2 Teachers)`);
    console.log(`   Students: ${students.length}`);
    console.log(`   Attendance: ${attendanceCount}`);
    console.log(`   Marks: ${marksCount}`);
    console.log(`   Timetable: ${timetableCount}`);
    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: vijay@gmail.com / admin123');
    console.log('   Teacher: sumit@gmail.com / teacher123');
    console.log('   Teacher: kunj@gmail.com / teacher123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
