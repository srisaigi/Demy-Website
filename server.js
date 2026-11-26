import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import session from 'express-session';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import 'dotenv/config';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 4173;
const DATA_FILE = path.join(__dirname, 'data', 'content.json');
const ENQUIRIES_FILE = path.join(__dirname, 'data', 'enquiries.json');
const MONGO_URI = process.env.MONGO_URI || '';
const SESSION_SECRET = process.env.SESSION_SECRET || 'demy-session-secret';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'demyadmin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Demy@Admin2026';

const defaultContent = {
  company: {
    name: 'Demy Software Solutions',
    phone: '+91 98765 43210',
    email: 'info@demysoftwaresolutions.com',
    whatsapp: '919876543210',
  },
  services: [
    { title: 'Custom Software Development', description: 'Tailored digital products for business growth.' },
    { title: 'Web Application Development', description: 'Modern and scalable web platforms.' },
    { title: 'Cloud Solutions and AWS Services', description: 'Scalable cloud infrastructure and migration support.' },
  ],
  projects: [
    {
      title: 'Digital Banking Platform',
      description: 'A secure and scalable digital banking solution.',
      technologies: ['Java', 'Spring Boot', 'AWS'],
    },
  ],
  careers: [
    { title: 'Senior Java Developer', description: 'Lead backend system development with Spring Boot.' },
  ],
};

const siteSchema = new mongoose.Schema(
  {
    company: { type: Object, default: {} },
    services: { type: Array, default: [] },
    projects: { type: Array, default: [] },
    careers: { type: Array, default: [] },
  },
  { collection: 'sitecontent' }
);

const adminUserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: 'admin' },
  },
  { collection: 'adminusers' }
);

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    company: { type: String, default: 'N/A' },
    phone: { type: String, default: 'N/A' },
    message: { type: String, required: true },
    source: { type: String, default: 'website' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'enquiries' }
);

const SiteContent = mongoose.models.SiteContent || mongoose.model('SiteContent', siteSchema);
const AdminUser = mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema);
const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 8 * 60 * 60 * 1000 },
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'dist')));

app.use((req, res, next) => {
  if (req.method === 'POST' && req.path === '/api/contact' && req.body && typeof req.body === 'object' && Object.keys(req.body).length === 0) {
    return next();
  }
  next();
});

const ensureDataFile = () => {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultContent, null, 2));
  }
};

const readJsonFile = () => {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (error) {
    return defaultContent;
  }
};

const persistJsonFile = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

const connectMongo = async () => {
  if (!MONGO_URI) return false;

  try {
    if (!mongoose.connection.readyState) {
      await mongoose.connect(MONGO_URI);
    }
    return true;
  } catch (error) {
    console.warn('MongoDB unavailable; using local JSON fallback.');
    return false;
  }
};

const ensureDefaultAdmin = async () => {
  const mongoReady = await connectMongo();
  if (!mongoReady) return;

  const existing = await AdminUser.findOne({ username: ADMIN_USERNAME }).lean();
  if (!existing) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await AdminUser.create({ username: ADMIN_USERNAME, passwordHash, role: 'admin' });
  }
};

const getSiteContent = async () => {
  const mongoReady = await connectMongo();
  if (mongoReady) {
    const item = await SiteContent.findOne({}).lean();
    if (item) return item;
    const created = await SiteContent.create(defaultContent);
    return created.toObject();
  }
  return readJsonFile();
};

const saveSiteContent = async (content) => {
  const mongoReady = await connectMongo();
  if (mongoReady) {
    await SiteContent.findOneAndUpdate(
      {},
      { ...content },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return;
  }

  persistJsonFile(content);
};

const requireAuth = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
};

const validateAdminCredentials = async (username, password) => {
  const mongoReady = await connectMongo();

  if (mongoReady) {
    const user = await AdminUser.findOne({ username }).lean();
    if (!user) return false;
    return bcrypt.compare(password, user.passwordHash);
  }

  return username === ADMIN_USERNAME && password === ADMIN_PASSWORD;
};

const ensureEnquiriesFile = () => {
  const dir = path.dirname(ENQUIRIES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(ENQUIRIES_FILE)) {
    fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify([], null, 2));
  }
};

const saveEnquiry = async (payload) => {
  const mongoReady = await connectMongo();

  if (mongoReady) {
    await Enquiry.create({
      name: payload.name,
      email: payload.email,
      company: payload.company || 'N/A',
      phone: payload.phone || 'N/A',
      message: payload.message,
      source: 'website',
    });
    return;
  }

  ensureEnquiriesFile();
  const existing = JSON.parse(fs.readFileSync(ENQUIRIES_FILE, 'utf8') || '[]');
  const entry = {
    ...payload,
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify([...existing, entry], null, 2));
};

const readEnquiries = async () => {
  const mongoReady = await connectMongo();

  if (mongoReady) {
    const records = await Enquiry.find({}).sort({ createdAt: -1 }).lean();
    return records;
  }

  ensureEnquiriesFile();
  try {
    return JSON.parse(fs.readFileSync(ENQUIRIES_FILE, 'utf8') || '[]');
  } catch (error) {
    return [];
  }
};

const handleContactSubmission = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { name, email, company, phone, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email, and message are required.' });
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const recipientEmail = process.env.RECIPIENT_EMAIL || 'info@demysoftwaresolutions.com';

  const enquiryPayload = {
    name,
    email,
    company: company || 'N/A',
    phone: phone || 'N/A',
    message,
  };

  if (!smtpHost || !smtpUser || !smtpPass) {
    await saveEnquiry(enquiryPayload);
    return res.status(200).json({
      message: 'Your enquiry has been saved successfully. SMTP is not configured yet, so it will be sent once production email settings are added.',
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `${name} <${smtpUser}>`,
      replyTo: email,
      to: recipientEmail,
      subject: `New project enquiry from ${company || 'Website visitor'}`,
      text: `Name: ${name}\nEmail: ${email}\nCompany: ${company || 'N/A'}\nPhone: ${phone || 'N/A'}\n\nProject Requirements:\n${message}`,
      html: `
        <h3>New Project Enquiry</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Company:</strong> ${company || 'N/A'}</p>
        <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br />')}</p>
      `,
    });

    await saveEnquiry(enquiryPayload);
    return res.status(200).json({ message: 'Your enquiry has been sent successfully.' });
  } catch (error) {
    console.error('Email send failed:', error);
    await saveEnquiry(enquiryPayload);
    return res.status(200).json({
      message: 'Your enquiry has been saved successfully. Email delivery will be enabled once SMTP credentials are configured.',
    });
  }
};

ensureDataFile();

app.get('/api/site', async (req, res) => {
  const data = await getSiteContent();
  res.json(data);
});

app.get('/api/admin/enquiries', async (req, res) => {
  const enquiries = await readEnquiries();
  res.json(enquiries);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mode: MONGO_URI ? 'mongo' : 'json' });
});

app.post('/api/contact', handleContactSubmission);

app.get('/api/admin/session', (req, res) => {
  res.json({ authenticated: !!req.session.user, user: req.session.user || null });
});

app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const valid = await validateAdminCredentials(username, password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  req.session.user = { username, role: 'admin' };
  return res.json({ success: true, message: 'Login successful.', user: req.session.user });
});

app.post('/api/admin/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: 'Logged out successfully.' });
  });
});

app.post('/api/site', requireAuth, async (req, res) => {
  const content = req.body;
  await saveSiteContent(content);
  res.json({ success: true, message: 'Content updated successfully.' });
});

app.get('/admin', (req, res) => {
  if (req.session && req.session.user) {
    return res.sendFile(path.join(__dirname, 'admin.html'));
  }
  return res.redirect('/admin-login.html');
});

app.get('/admin-login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-login.html'));
});

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next();
  }

  const indexFile = path.join(__dirname, 'dist', 'index.html');
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }

  return res.send('Website is building. Please run npm run build.');
});

const startServer = async () => {
  await ensureDefaultAdmin();
  app.listen(PORT, () => {
    console.log(`Demy admin backend running on http://localhost:${PORT}`);
    console.log(MONGO_URI ? 'MongoDB mode enabled.' : 'JSON fallback mode enabled.');
  });
};

startServer();
