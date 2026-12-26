import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient } from 'mongodb';
import { createApp } from './app.js';

test('accounts and sessions persist, passwords are hashed, and logout revokes access', async () => {
  const mongo = await MongoMemoryServer.create();
  const client = new MongoClient(mongo.getUri());
  await client.connect();
  const options = { client, databaseName: 'test', sessionSecret: 'test-secret-at-least-thirty-two-characters', origin: 'http://127.0.0.1:5174' };
  let running;
  async function start() {
    await client.connect();
    const { app, store } = await createApp(options);
    const server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    running = { server, store, url: `http://127.0.0.1:${server.address().port}` };
  }
  async function stop() {
    await new Promise(resolve => running.server.close(resolve));
    await running.store.close();
    running = null;
  }
  let cookie = '';
  async function request(path, body, origin = options.origin) {
    const response = await fetch(`${running.url}/api${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];
    return { status: response.status, data: await response.json(), setCookie };
  }
  try {
    await start();
    assert.equal((await request('/auth/me')).data.user, null);
    const credentials = { username: 'Test Player', email: 'player@example.com', password: 'long-test-password-123' };
    assert.equal((await request('/auth/signup', credentials, 'http://untrusted.example')).status, 403);
    assert.equal((await request('/auth/signup', { ...credentials, password: 'short' })).status, 400);
    const signup = await request('/auth/signup', credentials);
    assert.equal(signup.status, 201);
    assert.match(signup.setCookie, /HttpOnly/i);
    assert.match(signup.setCookie, /SameSite=Lax/i);
    assert.deepEqual(signup.data, { user: 'Test Player' });
    const stored = await client.db('test').collection('users').findOne({ usernameKey: 'test player' });
    assert.equal(stored.password, undefined);
    assert.notEqual(stored.passwordHash, credentials.password);
    assert.equal((await request('/auth/signup', { ...credentials, username: 'TEST PLAYER' })).status, 409);
    assert.equal((await request('/auth/me')).data.user, 'Test Player');
    // A new app instance must recover the existing session from MongoDB.
    await stop();
    await start();
    assert.equal((await request('/auth/me')).data.user, 'Test Player');
    const oldCookie = cookie;
    assert.equal((await request('/auth/logout', {})).status, 200);
    cookie = oldCookie;
    assert.equal((await request('/auth/me')).data.user, null);
    assert.equal((await request('/auth/login', { username: credentials.username, password: 'incorrect' })).status, 401);
    assert.equal((await request('/auth/login', { username: 'unknown', password: credentials.password })).status, 401);
    assert.equal((await request('/auth/login', { username: 'TEST PLAYER', password: credentials.password })).status, 200);
    assert.equal((await request('/auth/me')).data.user, 'Test Player');
    assert.notEqual(cookie, oldCookie);
  } finally {
    if (running) await stop();
    await client.close();
    await mongo.stop();
  }
});
