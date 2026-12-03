/**
 * Seed script — creates the first admin account.
 *
 * Usage:
 *   npm run seed
 *
 * In Docker:
 *   docker exec crm-backend npm run seed
 *
 * Credentials can be overridden with environment variables:
 *   SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD
 *
 * Safe to run multiple times — does nothing if an admin already exists.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../src/models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/crm';
const ADMIN_NAME = process.env.SEED_ADMIN_NAME || 'System Admin';
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@crm.local';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234!';

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected.');

  const existing = await User.findOne({ role: 'admin' });
  if (existing) {
    console.log(`\n✅ Admin already exists: ${existing.email}`);
    console.log('   Nothing to do.\n');
    await mongoose.disconnect();
    return;
  }

  await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: 'admin',
    isActive: true,
    mustChangePassword: true,
  });

  console.log('\n✅ Admin account created:');
  console.log(`   Name:     ${ADMIN_NAME}`);
  console.log(`   Email:    ${ADMIN_EMAIL}`);
  console.log(`   Password: ${ADMIN_PASSWORD}`);
  console.log('\n   ⚠️  Change this password immediately after first login.\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
