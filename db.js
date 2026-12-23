import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildSeedData } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

let cache = null;

export function makeId(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function defaultUserPatch(user) {
  const defaults = {
    softSkills: ['Problem Solving', 'Team Collaboration'],
    interests: ['Hackathons', 'Open Source'],
    availability: 'Weekdays 6–9 PM · Flexible weekends',
    experienceLevel:
      user.year?.includes('4th') || user.year?.includes('Staff')
        ? 'Advanced'
        : user.year?.includes('3rd')
          ? 'Intermediate'
          : user.year?.includes('2nd')
            ? 'Intermediate'
            : 'Beginner',
    certifications: [],
    helpCredits: 0,
    appliedOpportunityIds: [],
  };
  let changed = false;
  for (const [k, v] of Object.entries(defaults)) {
    if (user[k] === undefined) {
      user[k] = v;
      changed = true;
    }
  }
  return changed;
}

function migrateDb(db) {
  const seeded = buildSeedData();
  let changed = false;

  const collections = [
    'users',
    'skillSwaps',
    'projects',
    'opportunities',
    'mentorships',
    'qa',
    'helpRequests',
    'experiences',
    'invitations',
    'notifications',
    'creditLedger',
    'unibuddyChats',
  ];

  for (const col of collections) {
    if (!Array.isArray(db[col])) {
      db[col] = seeded[col] || [];
      changed = true;
    }
  }

  for (const u of db.users) {
    if (defaultUserPatch(u)) changed = true;
    const seedMatch = seeded.users.find((su) => su.id === u.id);
    if (seedMatch) {
      if (!u.softSkills?.length && seedMatch.softSkills?.length) {
        u.softSkills = seedMatch.softSkills;
        changed = true;
      }
      if (!u.interests?.length && seedMatch.interests?.length) {
        u.interests = seedMatch.interests;
        changed = true;
      }
      if (!u.certifications?.length && seedMatch.certifications?.length) {
        u.certifications = seedMatch.certifications;
        changed = true;
      }
      if ((u.helpCredits === 0 || u.helpCredits === undefined) && seedMatch.helpCredits > 0) {
        u.helpCredits = seedMatch.helpCredits;
        changed = true;
      }
      if (seedMatch.availability && u.availability === 'Weekdays 6–9 PM · Flexible weekends') {
        u.availability = seedMatch.availability;
        changed = true;
      }
    }
  }

  for (const s of db.skillSwaps) {
    if (!Array.isArray(s.messages)) {
      const seedSwap = seeded.skillSwaps.find((ss) => ss.id === s.id);
      s.messages = seedSwap?.messages || [];
      changed = true;
    }
    if (!Array.isArray(s.reviews)) {
      const seedSwap = seeded.skillSwaps.find((ss) => ss.id === s.id);
      s.reviews = seedSwap?.reviews || [];
      changed = true;
    }
  }

  for (const q of db.qa) {
    for (const a of q.answers || []) {
      if (!Array.isArray(a.likes)) {
        a.likes = [];
        changed = true;
      }
      if (a.isHelpful === undefined) {
        a.isHelpful = false;
        changed = true;
      }
    }
  }

  for (const h of db.helpRequests) {
    for (const o of h.offers || []) {
      if (!Array.isArray(o.likes)) {
        o.likes = [];
        changed = true;
      }
      if (o.isHelpful === undefined) {
        o.isHelpful = false;
        changed = true;
      }
    }
  }

  return changed;
}

export function loadDb() {
  if (cache) return cache;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seeded = buildSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf8');
    cache = seeded;
    return cache;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    cache = JSON.parse(raw);
    if (migrateDb(cache)) {
      saveDb(cache);
    }
    return cache;
  } catch {
    const seeded = buildSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf8');
    cache = seeded;
    return cache;
  }
}

export function saveDb(nextDb = cache) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextDb, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
  cache = nextDb;
}

export function getDb() {
  return loadDb();
}

export function awardCredits(db, userId, amount, reason, category = 'Contribution') {
  const user = db.users.find((u) => u.id === userId);
  if (!user || amount <= 0) return null;
  user.helpCredits = (user.helpCredits || 0) + amount;
  const entry = {
    id: makeId('crd'),
    userId,
    amount,
    reason,
    category,
    createdAt: new Date().toISOString(),
  };
  db.creditLedger = [entry, ...(db.creditLedger || [])];
  db.notifications = [
    {
      id: makeId('notif'),
      userId,
      type: 'credit',
      title: `+${amount} Help Credits earned`,
      message: reason,
      link: '/profile',
      read: false,
      createdAt: new Date().toISOString(),
    },
    ...(db.notifications || []),
  ];
  return entry;
}

export function pushNotification(db, userId, { type = 'info', title, message, link = '/dashboard' }) {
  const notif = {
    id: makeId('notif'),
    userId,
    type,
    title,
    message,
    link,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications = [notif, ...(db.notifications || [])];
  return notif;
}
