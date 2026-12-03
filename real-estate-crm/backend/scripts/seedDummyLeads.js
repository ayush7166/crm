const connectDB = require('../src/config/database');
const Lead = require('../src/models/Lead');

const names = [
  'Aarav Sharma',
  'Riya Patel',
  'Karan Singh',
  'Neha Kapoor',
  'Vikram Desai',
  'Pooja Mehta',
  'Rohan Gupta',
  'Sana Rao',
  'Ankit Jain',
  'Mira Iyer',
  'Devansh Nair',
  'Aisha Kaur',
  'Aditya Bhatt',
  'Simran Chawla',
  'Nikhil Verma',
  'Tanya Aggarwal',
  'Rakesh Nair',
  'Kavya Reddy',
  'Sameer Khan',
  'Priya Menon',
];

const propertyTypes = ['1BHK', '2BHK', '3BHK', 'Plot', 'Villa', 'Commercial', 'Other'];
const sources = ['Facebook', 'Google', 'Referral', 'Walk-in', 'Website', 'Other'];
const statuses = ['New', 'Contacted', 'Site Visit', 'Closed'];
const locations = ['Andheri', 'Bandra', 'Juhu', 'Powai', 'Thane', 'Noida', 'Gurgaon', 'Whitefield', 'Koramangala', 'MG Road'];
const agents = ['Amit Verma', 'Shreya Patel', 'Deepak Joshi', 'Nidhi Reddy', 'Rahul Sharma'];

const randomItem = (array) => array[Math.floor(Math.random() * array.length)];
const randomBudget = () => Math.round((Math.random() * 90 + 10) * 100000); // 10L to 1Cr

const buildLead = (index) => {
  const name = names[index % names.length];
  const sanitized = name.toLowerCase().replace(/\s+/g, '.');

  return {
    name,
    phone: `9${Math.floor(100000000 + Math.random() * 900000000)}`,
    email: `${sanitized}${index}@example.com`,
    budget: randomBudget(),
    location: randomItem(locations),
    propertyType: randomItem(propertyTypes),
    source: randomItem(sources),
    status: randomItem(statuses),
    assignedAgent: randomItem(agents),
    notes: [
      {
        content: `Initial contact established through ${randomItem(sources)}.`,
        createdBy: 'System',
      },
    ],
  };
};

const main = async () => {
  const arg = parseInt(process.argv[2], 10);
  const count = Number.isInteger(arg) && arg > 0 ? arg : 10;

  await connectDB();

  const leadRecords = Array.from({ length: count }, (_, index) => buildLead(index + 1));

  try {
    const created = await Lead.insertMany(leadRecords);
    console.log(`✅ Created ${created.length} dummy lead(s)`);
  } catch (error) {
    console.error('❌ Failed to seed dummy leads:', error.message || error);
    process.exit(1);
  }

  process.exit(0);
};

main();
