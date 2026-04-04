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
import Parent from '../models/Parent';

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
    await Parent.deleteMany({});

    console.log('🗑️  Cleared existing data.');

    // ═══════════════════════════════════════════════════════════
    // 1. CREATE SCHOOLS
    // ═══════════════════════════════════════════════════════════
    const school1 = await School.create({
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

    const school2 = await School.create({
      name: 'Riverside Academy',
      code: 'RA2024',
      email: 'admin@riverside.edu',
      phone: '+1234567891',
      address: '456 River Rd, Riverside',
      subscription: {
        plan: 'premium',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        isActive: true
      },
      isActive: true
    });

    console.log('🏫 Created 2 Schools');

    // ═══════════════════════════════════════════════════════════
    // 2. CREATE USERS - ALL 5 ROLES
    // ═══════════════════════════════════════════════════════════
    const salt = await bcrypt.genSalt(10);
    const password123 = await bcrypt.hash('password123', salt);

    // SuperAdmin (no schoolId - can access all schools)
    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'superadmin@eduflow.com',
      passwordHash: password123,
      role: 'SuperAdmin',
      // No schoolId for SuperAdmin
    });

    // School 1 Users
    const schoolAdmin1 = await User.create({
      name: 'Vijay Admin',
      email: 'vijay@gmail.com',
      passwordHash: password123,
      role: 'SchoolAdmin',
      schoolId: school1._id
    });

    const teacher1 = await User.create({
      name: 'Sumit Teacher',
      email: 'sumit@gmail.com',
      passwordHash: password123,
      role: 'Teacher',
      schoolId: school1._id
    });

    const studentUser1 = await User.create({
      name: 'Alice Smith',
      email: 'alice@student.com',
      passwordHash: password123,
      role: 'Student',
      schoolId: school1._id
    });

    const parentUser1 = await User.create({
      name: 'John Smith',
      email: 'john@parent.com',
      passwordHash: password123,
      role: 'Parent',
      schoolId: school1._id
    });

    // School 2 Users
    const schoolAdmin2 = await User.create({
      name: 'Sarah Admin',
      email: 'sarah@gmail.com',
      passwordHash: password123,
      role: 'SchoolAdmin',
      schoolId: school2._id
    });

    const teacher2 = await User.create({
      name: 'Mike Teacher',
      email: 'mike@gmail.com',
      passwordHash: password123,
      role: 'Teacher',
      schoolId: school2._id
    });

    console.log('👥 Created Users for all 5 roles');

    // ═══════════════════════════════════════════════════════════
    // 3. CREATE TEACHER PROFILES
    // ═══════════════════════════════════════════════════════════
    const teacherProfile1 = await Teacher.create({
      schoolId: school1._id,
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
      schoolId: school2._id,
      userId: teacher2._id,
      employeeId: 'EMP002',
      department: 'Science',
      subjects: ['Science', 'Chemistry'],
      classes: [
        { class: '9', section: 'A' }
      ],
      joiningDate: new Date(),
      workload: {
        totalClasses: 8,
        totalHours: 12
      },
      isActive: true
    });

    console.log('👨‍🏫 Created Teacher Profiles');

    // ═══════════════════════════════════════════════════════════
    // 4. CREATE STUDENTS (School 1)
    // ═══════════════════════════════════════════════════════════
    const studentNames = [
      'Alice Smith', 'Bob Johnson', 'Charlie Brown', 'Diana Prince', 'Eve Adams',
      'Frank Miller', 'Grace Lee', 'Henry Wilson', 'Ivy Chen', 'Jack Davis'
    ];
    const students = [];

    for (let i = 0; i < studentNames.length; i++) {
      const student = await Student.create({
        schoolId: school1._id,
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

    // ═══════════════════════════════════════════════════════════
    // 5. CREATE PARENT PROFILE
    // ═══════════════════════════════════════════════════════════
    const parentProfile = await Parent.create({
      schoolId: school1._id,
      userId: parentUser1._id,
      name: 'John Smith',
      email: 'john@parent.com',
      phone: '+1234567999',
      students: [students[0]._id], // Alice Smith
      relationship: 'Father',
      occupation: 'Engineer',
      address: '789 Oak St, Springfield',
      isActive: true
    });

    console.log('👨‍👩‍👧 Created Parent Profile');

    // ═══════════════════════════════════════════════════════════
    // 6. CREATE ATTENDANCE (School 1, last 7 days)
    // ═══════════════════════════════════════════════════════════
    const today = new Date();
    let attendanceCount = 0;
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      date.setHours(0, 0, 0, 0);

      for (const student of students) {
        const status = Math.random() > 0.15 ? 'Present' : (Math.random() > 0.5 ? 'Absent' : 'Late');
        await Attendance.create({
          schoolId: school1._id,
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

    // ═══════════════════════════════════════════════════════════
    // 7. CREATE MARKS (School 1)
    // ═══════════════════════════════════════════════════════════
    const subjects = ['Mathematics', 'Science', 'English', 'Physics', 'Chemistry'];
    let marksCount = 0;

    for (const student of students) {
      for (const subject of subjects) {
        const marks = Math.floor(Math.random() * 41) + 60;
        await Mark.create({
          schoolId: school1._id,
          studentId: student._id,
          subject,
          marks,
          totalMarks: 100,
          examType: 'midterm'
        });
        marksCount++;
      }
    }

    console.log(`📝 Created ${marksCount} Marks`);

    // ═══════════════════════════════════════════════════════════
    // 8. CREATE TIMETABLE (School 1)
    // ═══════════════════════════════════════════════════════════
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const slots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '14:00-15:00'];
    let timetableCount = 0;

    for (const day of days) {
      for (let i = 0; i < slots.length; i++) {
        const subject = subjects[i % subjects.length];
        
        await Timetable.create({
          schoolId: school1._id,
          studentClass: '10',
          section: 'A',
          day,
          timeSlot: slots[i],
          subject,
          teacherId: teacher1._id,
          conflictDetected: false
        });
        timetableCount++;
      }
    }

    console.log(`📅 Created ${timetableCount} Timetable entries`);

    // ═══════════════════════════════════════════════════════════
    // SUMMARY
    // ═══════════════════════════════════════════════════════════
    console.log('\n🎉 Seeding complete!');
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('📊 DATABASE SUMMARY');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`   Schools: 2`);
    console.log(`   Users: 7 (1 SuperAdmin, 2 SchoolAdmins, 2 Teachers, 1 Student, 1 Parent)`);
    console.log(`   Students: ${students.length}`);
    console.log(`   Attendance: ${attendanceCount}`);
    console.log(`   Marks: ${marksCount}`);
    console.log(`   Timetable: ${timetableCount}`);
    
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('🔐 LOGIN CREDENTIALS - ALL ROLES');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('\n1️⃣  SUPERADMIN (Access all schools)');
    console.log('   Email: superadmin@eduflow.com');
    console.log('   Password: password123');
    console.log('   Can: Manage all schools, create schools, view all data');
    
    console.log('\n2️⃣  SCHOOL ADMIN - Springfield High School');
    console.log('   Email: vijay@gmail.com');
    console.log('   Password: password123');
    console.log('   Can: Manage teachers, students, exams, settings');
    
    console.log('\n3️⃣  SCHOOL ADMIN - Riverside Academy');
    console.log('   Email: sarah@gmail.com');
    console.log('   Password: password123');
    console.log('   Can: Manage teachers, students, exams, settings');
    
    console.log('\n4️⃣  TEACHER - Springfield High School');
    console.log('   Email: sumit@gmail.com');
    console.log('   Password: password123');
    console.log('   Can: View students, mark attendance, enter grades');
    
    console.log('\n5️⃣  TEACHER - Riverside Academy');
    console.log('   Email: mike@gmail.com');
    console.log('   Password: password123');
    console.log('   Can: View students, mark attendance, enter grades');
    
    console.log('\n6️⃣  STUDENT - Springfield High School');
    console.log('   Email: alice@student.com');
    console.log('   Password: password123');
    console.log('   Can: View own grades, attendance, timetable');
    
    console.log('\n7️⃣  PARENT - Springfield High School');
    console.log('   Email: john@parent.com');
    console.log('   Password: password123');
    console.log('   Can: View child\'s grades, attendance, reports');
    
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('💡 TIP: All passwords are "password123" for easy testing');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
