const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

console.log('🌱 Seeding CloudVault...');

db.exec(`
  DELETE FROM files;
  DELETE FROM users;
`);

const pwd = bcrypt.hashSync('vault123', 10);
const uid = uuidv4();

db.prepare('INSERT INTO users (id, name, email, password, used_storage) VALUES (?, ?, ?, ?, ?)').run(uid, 'Vault Admin', 'user@cloudvault.io', pwd, 2500000000);

const files = [
  { id: uuidv4(), name: 'Q2_Financial_Report_2026.pdf', size: 14500000, category: 'document', owner_id: uid },
  { id: uuidv4(), name: 'Product_Mockups_v3.fig', size: 125000000, category: 'design', owner_id: uid },
  { id: uuidv4(), name: 'Company_Offsite_Video.mp4', size: 850000000, category: 'media', owner_id: uid },
  { id: uuidv4(), name: 'Production_Database_Backup.sql', size: 420000000, category: 'archive', owner_id: uid }
];

const insert = db.prepare('INSERT INTO files (id, name, size, category, owner_id) VALUES (?, ?, ?, ?, ?)');
files.forEach(f => insert.run(f.id, f.name, f.size, f.category, f.owner_id));

console.log('✅ CloudVault seeded successfully!');

// Seed files updated
