import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/demy';

const siteSchema = new mongoose.Schema({
  company: {
    name: String,
    phone: String,
    email: String,
    whatsapp: String,
  },
  services: Array,
  projects: Array,
  careers: Array,
});

const userSchema = new mongoose.Schema({
  username: String,
  passwordHash: String,
  role: { type: String, default: 'admin' },
});

const Site = mongoose.model('Site', siteSchema);
const User = mongoose.model('User', userSchema);

const connectDatabase = async () => {
  if (!mongoose.connection.readyState) {
    await mongoose.connect(MONGO_URI);
  }
};

const createDefaultAdmin = async () => {
  await connectDatabase();
  const existing = await User.findOne({ username: 'demyadmin' });
  if (!existing) {
    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.default.hash('Demy@Admin2026', 10);
    await User.create({ username: 'demyadmin', passwordHash, role: 'admin' });
  }
};

const generateToken = (user) => jwt.sign({ username: user.username, role: user.role }, process.env.JWT_SECRET || 'change-me', { expiresIn: '8h' });

export { connectDatabase, createDefaultAdmin, Site, User, generateToken };
