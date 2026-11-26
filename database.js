import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, 'data', 'database.json');

const ensureDatabase = () => {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(
      DATA_PATH,
      JSON.stringify(
        {
          users: [
            {
              id: 1,
              username: 'demyadmin',
              passwordHash: '$2a$10$D9E8QZ6jv1zD6mZmLmn2H.1K5I8w9WjwR5bw2b2M8qBfG3xM8vX2W',
            },
          ],
          siteContent: {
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
          },
        },
        null,
        2
      )
    );
  }
};

const readDatabase = () => {
  ensureDatabase();
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
};

const writeDatabase = (data) => {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
};

export { DATA_PATH, readDatabase, writeDatabase };
