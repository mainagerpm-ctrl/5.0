import { requireAdmin } from '../../../lib/auth';
import { getSessions, getMessages, deleteSession } from '../../../lib/store';

export default async function handler(req, res) {
  const ok = await requireAdmin(req, res);
  if (!ok) return;

  if (req.method === 'GET') {
    const sessions = getSessions();
    const list = Object.values(sessions).sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
    );
    return res.status(200).json({ sessions: list });
  }

  if (req.method === 'DELETE') {
    let body = '';
    await new Promise((resolve, reject) => {
      req.on('data', c => body += c);
      req.on('end', resolve);
      req.on('error', reject);
    });
    const { sessionId } = JSON.parse(body);
    deleteSession(sessionId);
    return res.status(200).json({ success: true });
  }

  return res.status(405).end();
}

export const config = { api: { bodyParser: false } };
