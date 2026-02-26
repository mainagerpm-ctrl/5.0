import { getSettings } from '../../lib/store';

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const settings = getSettings();

  // Only expose public (non-secret) settings to the widget
  return res.status(200).json({
    assistantName: settings.assistantName || 'Assistant',
    welcomeMessage: settings.welcomeMessage || 'Hi! How can I help you today?',
    widgetColor: settings.widgetColor || '#6366f1',
    widgetPosition: settings.widgetPosition || 'bottom-right',
    avatarUrl: settings.avatarUrl || '',
    avatarEmoji: settings.avatarEmoji || '🤖',
    autoOpenDelay: settings.autoOpenDelay || 0,
    enabled: settings.enabled !== false,
  });
}
