/**
 * Simple file-based store using /tmp (works on Vercel serverless).
 * For production scale, swap the read/write calls with a DB like Vercel KV,
 * PlanetScale, or Supabase — the interface stays identical.
 */
import fs from 'fs';
import path from 'path';

const DATA_DIR = process.env.DATA_DIR || '/tmp/mainager-data';

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function filePath(name) {
  ensureDir(DATA_DIR);
  return path.join(DATA_DIR, `${name}.json`);
}

function readStore(name) {
  const fp = filePath(name);
  if (!fs.existsSync(fp)) return {};
  try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch { return {}; }
}

function writeStore(name, data) {
  ensureDir(DATA_DIR);
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2));
}

// ── Settings ─────────────────────────────────────────────────────────────────
export function getSettings() {
  return readStore('settings');
}

export function saveSettings(settings) {
  const existing = readStore('settings');
  writeStore('settings', { ...existing, ...settings });
}

// ── Sessions / Messages ───────────────────────────────────────────────────────
export function getSessions() {
  return readStore('sessions');
}

export function getSession(sessionId) {
  const sessions = readStore('sessions');
  return sessions[sessionId] || null;
}

export function createOrUpdateSession(sessionId, data) {
  const sessions = readStore('sessions');
  sessions[sessionId] = {
    id: sessionId,
    createdAt: sessions[sessionId]?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messageCount: 0,
    ...sessions[sessionId],
    ...data,
  };
  writeStore('sessions', sessions);
  return sessions[sessionId];
}

export function getMessages(sessionId) {
  const msgs = readStore('messages');
  return msgs[sessionId] || [];
}

export function addMessage(sessionId, role, content) {
  const msgs = readStore('messages');
  if (!msgs[sessionId]) msgs[sessionId] = [];
  const msg = {
    id: Date.now() + Math.random(),
    sessionId,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
  msgs[sessionId].push(msg);
  // Keep last 200 messages per session
  if (msgs[sessionId].length > 200) msgs[sessionId] = msgs[sessionId].slice(-200);
  writeStore('messages', msgs);

  // Update session stats
  createOrUpdateSession(sessionId, {
    messageCount: msgs[sessionId].length,
    lastMessage: content.substring(0, 100),
  });

  return msg;
}

export function deleteSession(sessionId) {
  const sessions = readStore('sessions');
  const msgs = readStore('messages');
  delete sessions[sessionId];
  delete msgs[sessionId];
  writeStore('sessions', sessions);
  writeStore('messages', msgs);
}

// ── Knowledge Files ───────────────────────────────────────────────────────────
export function getKnowledgeFiles() {
  const store = readStore('knowledge');
  return store.files || [];
}

export function addKnowledgeFile(file) {
  const store = readStore('knowledge');
  if (!store.files) store.files = [];
  store.files.push({ ...file, id: Date.now().toString(), uploadedAt: new Date().toISOString() });
  writeStore('knowledge', store);
}

export function deleteKnowledgeFile(id) {
  const store = readStore('knowledge');
  store.files = (store.files || []).filter(f => f.id !== id);
  writeStore('knowledge', store);
}

export function getKnowledgeText() {
  const store = readStore('knowledge');
  return (store.files || []).map(f => f.content || '').join('\n\n---\n\n');
}
