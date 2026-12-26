import 'dotenv/config';
import { MongoClient } from 'mongodb';
import { createApp } from './app.js';

const { MONGODB_URI, SESSION_SECRET, MONGODB_DB = 'gamefinder', APP_ORIGIN = 'http://127.0.0.1:5174', API_PORT = '3001' } = process.env;
if (!MONGODB_URI || !SESSION_SECRET || SESSION_SECRET.length < 32) {
  console.error('Configure MONGODB_URI and SESSION_SECRET (at least 32 characters) in .env. See .env.example.');
  process.exit(1);
}
const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
try {
  await client.connect();
  const { app, store } = await createApp({ client, databaseName: MONGODB_DB,
    sessionSecret: SESSION_SECRET, origin: APP_ORIGIN, production: process.env.NODE_ENV === 'production' });
  const server = app.listen(Number(API_PORT), '127.0.0.1', () => console.log(`GameFinder API listening on http://127.0.0.1:${API_PORT}`));
  function shutdown() {
    server.close(async () => {
      await store.close();
      await client.close();
      process.exit(0);
    });
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error(`Backend startup failed (${error.name}). Check Atlas credentials, network access, and .env.`);
  await client.close();
  process.exit(1);
}
