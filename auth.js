import bcrypt from 'bcryptjs';
import { readDatabase } from './database.js';

const DEFAULT_PASSWORD = 'Demy@Admin2026';

const hashPassword = async (password) => bcrypt.hash(password, 10);

const verifyPassword = async (password, hash) => bcrypt.compare(password, hash);

const ensureDefaultAdmin = async () => {
  const db = readDatabase();
  const existing = db.users?.find((user) => user.username === 'demyadmin');

  if (existing) return;

  db.users = [
    {
      id: 1,
      username: 'demyadmin',
      passwordHash: await hashPassword(DEFAULT_PASSWORD),
    },
  ];

  fs.writeFileSync(path.join(process.cwd(), 'data', 'database.json'), JSON.stringify(db, null, 2));
};

export { DEFAULT_PASSWORD, hashPassword, verifyPassword, ensureDefaultAdmin };
