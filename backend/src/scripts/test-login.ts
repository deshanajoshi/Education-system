import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User';

dotenv.config();

const testLogin = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/Education';
    await mongoose.connect(uri);
    console.log('✅ Connected to DB');

    // Check all users
    const users = await User.find({});
    console.log('\n📋 All users in database:');
    users.forEach(user => {
      console.log(`  - ${user.email} (${user.role})`);
    });

    // Test admin login
    const adminEmail = 'vijay@gmail.com';
    const adminPassword = 'admin123';
    
    console.log(`\n🔐 Testing login for: ${adminEmail}`);
    
    const user = await User.findOne({ email: adminEmail });
    
    if (!user) {
      console.log('❌ User not found in database');
      process.exit(1);
    }
    
    console.log('✅ User found:', {
      name: user.name,
      email: user.email,
      role: user.role,
      hasPasswordHash: !!user.passwordHash
    });
    
    const isPasswordValid = await bcrypt.compare(adminPassword, user.passwordHash);
    
    if (isPasswordValid) {
      console.log('✅ Password is correct!');
      console.log('\n✨ Admin login should work with:');
      console.log(`   Email: ${adminEmail}`);
      console.log(`   Password: ${adminPassword}`);
    } else {
      console.log('❌ Password is incorrect');
      console.log('   The password hash in database does not match "admin123"');
      console.log('   You may need to reseed the database');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

testLogin();
