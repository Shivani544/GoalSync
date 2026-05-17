require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI);

const importData = async () => {
  try {
    await User.deleteMany();

    const password = '123456';

    // 1. Create Manager & Admin
    const manager = await User.create({
      name: 'Manager User',
      email: 'manager@goalsync.com',
      password: password,
      role: 'Manager',
      department: 'Engineering'
    });

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@goalsync.com',
      password: password,
      role: 'Admin'
    });

    // 2. Create Employee and assign Manager
    const employee = await User.create({
      name: 'Employee User',
      email: 'employee@goalsync.com',
      password: password,
      role: 'Employee',
      department: 'Engineering',
      managerId: manager._id
    });

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

importData();
