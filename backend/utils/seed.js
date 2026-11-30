// Usage: npm run seed   (creates an admin, a demo user and sample notes)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Folder = require('../models/Folder');
const Note = require('../models/Note');

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({}), Folder.deleteMany({}), Note.deleteMany({})]);

  await User.create({ name: 'Admin', email: 'admin@notespace.com', password: 'Admin@123', role: 'admin' });
  const demo = await User.create({ name: 'Demo Student', email: 'demo@notespace.com', password: 'Demo@123' });

  const sem = await Folder.create({ name: 'Semester 5', owner: demo._id });
  const web = await Folder.create({ name: 'Web Development', owner: demo._id, parent: sem._id });

  await Note.create([
    { title: 'JWT access vs refresh tokens', content: 'Access tokens are short lived. Refresh tokens get a new access token and should be rotated.', owner: demo._id, folder: web._id, tags: ['jwt', 'auth'], isPinned: true },
    { title: 'MongoDB aggregation basics', content: '$match, $group, $lookup, $unwind, $project and $sort make up most pipelines.', owner: demo._id, folder: web._id, tags: ['mongodb'], lastOpenedAt: daysAgo(10) },
    { title: 'React Context API', content: 'createContext, Provider, and useContext remove prop drilling for shared state.', owner: demo._id, folder: sem._id, tags: ['react'], lastOpenedAt: daysAgo(9) },
    { title: 'Operating systems: scheduling', content: 'FCFS, SJF, Round Robin and priority scheduling compared.', owner: demo._id, tags: ['os'], lastOpenedAt: daysAgo(15) },
  ]);

  console.log('Seeded. Admin: admin@notespace.com / Admin@123 | User: demo@notespace.com / Demo@123');
  await mongoose.disconnect();
})();
