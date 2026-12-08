require('dotenv').config();

const readline = require('readline');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const Admin = require('../models/Admin');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const BCRYPT_SALT_ROUNDS = 12;

const promptText = (question) =>
  new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });

const promptPassword = (question) =>
  new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      return promptText(question).then(resolve);
    }

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    process.stdout.write(question);
    rl.stdoutMuted = true;
    rl._writeToOutput = function writeToOutput(stringToWrite) {
      if (!rl.stdoutMuted) {
        process.stdout.write(stringToWrite);
      }
    };

    rl.question('', (password) => {
      rl.close();
      process.stdout.write('\n');
      resolve(password);
    });
  });

const createAdmin = async () => {
  try {
    let name = process.env.ADMIN_NAME ? process.env.ADMIN_NAME.trim() : '';
    let email = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.trim().toLowerCase() : '';
    let password = process.env.ADMIN_PASSWORD || '';

    if (!name) {
      name = (await promptText('Admin name: ')).trim();
    }
    if (!email) {
      email = (await promptText('Admin email: ')).trim().toLowerCase();
    }
    if (!password) {
      password = await promptPassword('Admin password (min 8 chars): ');
    }

    if (!name) {
      throw new Error('Administrator name is required.');
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      throw new Error('A valid administrator email is required.');
    }
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(
        `Administrator password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      );
    }

    await connectDatabase();

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      throw new Error(`An administrator with email "${email}" already exists.`);
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const admin = await Admin.create({
      name,
      email,
      passwordHash,
      role: 'admin',
      isActive: true,
    });

    console.log(`Administrator created successfully: ${admin.email} (id: ${admin._id})`);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

createAdmin().catch((error) => {
  console.error(`Failed to create administrator: ${error.message}`);
  process.exit(1);
});
