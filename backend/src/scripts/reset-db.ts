import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from '../models/Student';
import User from '../models/User';
import Attendance from '../models/Attendance';
import Mark from '../models/Mark';
import Timetable from '../models/Timetable';
import AuditLog from '../models/AuditLog';

dotenv.config();

const resetDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/Education');
    console.log('Connected to MongoDB. Wiping database...');

    await Student.deleteMany({});
    await User.deleteMany({});
    await Attendance.deleteMany({});
    await Mark.deleteMany({});
    await Timetable.deleteMany({});
    await AuditLog.deleteMany({});
    
    // Explicitly drop indexes so uniquely constrained Roll Numbers aren't sticky
    try { await Student.collection.dropIndexes(); } catch(e) {}

    console.log('Database collections wiped and indexes dropped fully.');
    process.exit(0);
  } catch (error) {
    console.error('Error wiping db:', error);
    process.exit(1);
  }
};

resetDB();
