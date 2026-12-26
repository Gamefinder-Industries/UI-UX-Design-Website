import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import { rateLimit } from 'express-rate-limit';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { ObjectId } from 'mongodb';

const deriveKey = promisify(scrypt);
const sessionName = 'gamefinder.sid';

export async function createApp({ client, databaseName, sessionSecret, origin, production = false }) {
  const db = client.db(databaseName);
  const users = db.collection('users');
  await users.createIndex({ usernameKey: 1 }, { unique: true });
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!['GET', 'HEAD'].includes(req.method) && req.get('origin') !== origin) {
      return res.status(403).json({ error: 'Request origin is not allowed.' });
    }
    next();
  });
  const store = MongoStore.create({ client, dbName: databaseName, collectionName: 'sessions' });
  app.use('/api', session({
    name: sessionName,
    secret: sessionSecret,
    store,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: production, maxAge: 7 * 24 * 60 * 60 * 1000 },
  }));
  const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30,
    message: { error: 'Too many attempts. Please try again in 15 minutes.' } });
  app.use(['/api/auth/login', '/api/auth/signup'], authLimit);

  async function signIn(req, user) {
    await new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
    req.session.userId = user._id.toString();
    await new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
  }

  app.get('/api/health', async (req, res) => {
    await db.command({ ping: 1 });
    res.json({ status: 'ok' });
  });
  app.get('/api/auth/me', async (req, res) => {
    const user = req.session.userId
      ? await users.findOne({ _id: new ObjectId(req.session.userId) }, { projection: { username: 1 } })
      : null;
    res.json({ user: user?.username ?? null });
  });
  app.post('/api/auth/signup', async (req, res) => {
    const { username, email, password } = req.body ?? {};
    if (typeof username !== 'string' || !/^[\p{L}\p{N}_ .-]{1,40}$/u.test(username.trim())) {
      return res.status(400).json({ error: 'Use a username of 1–40 letters, numbers, spaces, dots, hyphens or underscores.' });
    }
    if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Enter a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
      return res.status(400).json({ error: 'Use a password between 12 and 128 characters.' });
    }
    const salt = randomBytes(16).toString('hex');
    const passwordHash = (await deriveKey(password, salt, 64)).toString('hex');
    const user = { username: username.trim(), usernameKey: username.trim().toLowerCase(),
      email: email.trim(), salt, passwordHash, createdAt: new Date() };
    try {
      const result = await users.insertOne(user);
      user._id = result.insertedId;
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ error: 'That username is already taken.' });
      throw error;
    }
    await signIn(req, user);
    res.status(201).json({ user: user.username });
  });
  app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || username.length > 40 || typeof password !== 'string' || password.length > 128) {
      return res.status(400).json({ error: 'Enter a valid username and password.' });
    }
    const user = await users.findOne({ usernameKey: username.trim().toLowerCase() });
    // Derive a key even for unknown users to avoid skipping password work.
    const hash = await deriveKey(password, user?.salt ?? 'gamefinder-unknown-user', 64);
    if (!user || !timingSafeEqual(hash, Buffer.from(user.passwordHash, 'hex'))) {
      return res.status(401).json({ error: 'Wrong username or password.' });
    }
    await signIn(req, user);
    res.json({ user: user.username });
  });
  app.post('/api/auth/logout', async (req, res) => {
    await new Promise((resolve, reject) => req.session.destroy(error => error ? reject(error) : resolve()));
    res.clearCookie(sessionName, { httpOnly: true, sameSite: 'lax', secure: production });
    res.json({ user: null });
  });
  app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));
  app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
    console.error('API request failed:', error.name);
    res.status(500).json({ error: 'Unable to complete the request. Please try again.' });
  });
  return { app, store };
}
