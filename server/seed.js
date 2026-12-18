// Run once from the server folder:  node seed.js
// Adds demo lost/found items (reported by the demo and admin accounts).
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Item = require('./models/Item');

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

// [type, title, description, category, location, daysAgo, owner]  owner: 'demo' | 'admin'
const rows = [
  ['lost',  'Black Leather Wallet', 'Black leather wallet with a student ID card inside, lost near the library.', 'Wallets', 'Main Library', 2, 'demo'],
  ['found', 'Black Wallet Found', 'Found a black leather wallet with an ID card near the library entrance.', 'Wallets', 'Main Library', 1, 'admin'],
  ['lost',  'Samsung Galaxy Phone', 'Blue Samsung phone with a cracked screen protector, lost in the cafeteria.', 'Electronics', 'Cafeteria', 3, 'demo'],
  ['found', 'Samsung Phone Found', 'Found a blue Samsung phone on a cafeteria table, screen protector cracked.', 'Electronics', 'Cafeteria', 2, 'admin'],
  ['lost',  'House Keys with Red Keychain', 'Set of three keys on a red keychain, lost somewhere on the main ground.', 'Keys', 'Main Ground', 4, 'admin'],
  ['found', 'Set of Keys Found', 'Found keys with a red keychain near the sports ground bench.', 'Keys', 'Main Ground', 3, 'demo'],
  ['lost',  'Grey Backpack', 'Grey backpack containing notebooks and a laptop charger, lost in Block B.', 'Bags', 'Block B', 5, 'demo'],
  ['found', 'Blue Water Bottle', 'Blue steel water bottle found in the computer lab after the evening class.', 'Bottles', 'Computer Lab', 1, 'admin'],
  ['lost',  'Silver Wrist Watch', 'Silver analog wrist watch with a brown strap, lost near the mosque.', 'Watches', 'University Mosque', 6, 'admin'],
  ['found', 'Calculator Found', 'Scientific calculator found on a desk in Room 12 after the maths exam.', 'Stationery', 'Block A Room 12', 2, 'demo'],
  ['lost',  'Prescription Glasses', 'Black framed prescription glasses in a brown case, lost in the admin block.', 'Accessories', 'Admin Block', 3, 'admin'],
  ['found', 'Umbrella Found', 'Black umbrella left at the bus stop outside the main gate.', 'Other', 'Main Gate', 1, 'demo'],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const demo = await User.findOne({ email: 'demo@lostlink.com' });
  const admin = await User.findOne({ email: 'admin@lostlink.com' });
  if (!demo || !admin) {
    console.log('demo@lostlink.com and admin@lostlink.com must exist first.');
    process.exit(1);
  }
  let added = 0;
  for (const [type, title, description, category, location, d, owner] of rows) {
    const reportedBy = (owner === 'demo' ? demo : admin)._id;
    const exists = await Item.findOne({ title, reportedBy });
    if (exists) continue;
    await Item.create({ type, title, description, category, location, date: daysAgo(d), reportedBy });
    added++;
  }
  console.log(`Done. Added ${added} items.`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
