const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/logic.js');
const Sync = require('../js/sync.js');

/* One stored document with Firestore's write precondition. */
function server() {
  const db = { doc: null, version: 0, writes: 0, beforeWrite: null };
  const reply = (status, body) => Promise.resolve({ ok: status < 300, status, json: () => Promise.resolve(body) });
  db.fetch = (url, opt = {}) => {
    if (url.includes('/accounts:')) return reply(200, { localId: 'u1', email: 'a@b.test', idToken: 't', refreshToken: 'r', expiresIn: '3600' });
    if (opt.method === 'PATCH') {
      if (db.beforeWrite) { db.beforeWrite(); db.beforeWrite = null; }
      const q = new URL(url).searchParams;
      const want = q.get('currentDocument.updateTime');
      if (want ? want !== String(db.version) : db.doc !== null) return reply(409, { error: { status: 'ABORTED' } });
      db.doc = JSON.parse(opt.body).fields.data.stringValue; db.version++; db.writes++;
      return reply(200, {});
    }
    if (db.doc === null) return reply(404, { error: { status: 'NOT_FOUND' } });
    return reply(200, { fields: { data: { stringValue: db.doc } }, updateTime: String(db.version) });
  };
  return db;
}
function device(db) {
  const mem = {};
  const storage = { getItem: (k) => mem[k] || null, setItem: (k, v) => { mem[k] = v; }, removeItem: (k) => { delete mem[k]; } };
  const api = Sync.create({ config: { apiKey: 'k', projectId: 'p' }, fetch: db.fetch, storage });
  const d = { api, state: L.defaultState() };
  d.sync = async () => { const r = await api.sync(d.state); d.state = r.state; r.done(); };
  d.signIn = () => api.signIn('a@b.test', 'password1');
  return d;
}
const mark = (d, key, v) => { d.state.marks[key] = v; d.state.saved++; };

test('two devices end up with everything, without rewriting unchanged data', async () => {
  const db = server(), phone = device(db), laptop = device(db);
  await phone.signIn();
  phone.state.branch = 'CSE';
  mark(phone, '2027-01-11|1|MLL', 'P');
  await phone.sync();
  await laptop.signIn();
  await laptop.sync();
  assert.strictEqual(laptop.state.branch, 'CSE');
  mark(laptop, '2027-01-12|2|ML', 'A');
  mark(phone, '2027-01-12|3|WSN', 'P');
  await laptop.sync();
  await phone.sync();
  await laptop.sync();
  assert.strictEqual(Object.keys(laptop.state.marks).length, 3);
  assert.ok(L.same(phone.state, laptop.state));
  const writes = db.writes;
  await phone.sync();
  await laptop.sync();
  assert.strictEqual(db.writes, writes);
});

test('a write that loses the race is merged and sent again', async () => {
  const db = server(), phone = device(db);
  await phone.signIn();
  phone.state.branch = 'CSE';
  await phone.sync();
  mark(phone, '2027-01-11|1|MLL', 'P');
  db.beforeWrite = () => {
    const other = JSON.parse(db.doc);
    other.notes = { ML: 'from the laptop' };
    db.doc = JSON.stringify(other); db.version++;
  };
  await phone.sync();
  const saved = JSON.parse(db.doc);
  assert.strictEqual(saved.notes.ML, 'from the laptop');
  assert.strictEqual(saved.marks['2027-01-11|1|MLL'], 'P');
});

test('an emptied device never erases the account', async () => {
  const db = server(), phone = device(db);
  await phone.signIn();
  phone.state.branch = 'CSE';
  mark(phone, '2027-01-11|1|MLL', 'P');
  await phone.sync();
  phone.state = L.defaultState();
  await phone.sync();
  assert.strictEqual(phone.state.marks['2027-01-11|1|MLL'], 'P');
});

test('without settings the account features stay off', () => {
  assert.strictEqual(Sync.create({ config: { apiKey: '', projectId: '' } }).enabled, false);
});
