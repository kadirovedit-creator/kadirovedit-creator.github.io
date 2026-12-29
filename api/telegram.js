/**
 * COFCLIENT — Telegram Bot Webhook (Vercel Serverless Function)
 * Endpoint: https://cofclient.vercel.app/api/telegram
 *
 * Security:
 *   NEVER hardcode the bot token in this public repository.
 *   Set TELEGRAM_BOT_TOKEN in Vercel -> Settings -> Environment Variables.
 */

const WEBAPP_URL = 'https://cofclient.vercel.app';
const SERVERS_URL = 'https://cofclient.vercel.app/servers';
const SUPPORT_URL = 'https://t.me/cofeature';
const GH_REPO = 'kadirovedit-creator/cofclinet';
const FALLBACK_EXE_URL = `https://github.com/${GH_REPO}/releases/download/latest/COFCLIENT-Setup.exe`;
const RELEASE_PAGE_URL = `https://github.com/${GH_REPO}/releases/tag/latest`;

function formatUzTime(isoStr) {
  if (!isoStr) return "noma'lum";
  try {
    return new Intl.DateTimeFormat('uz-UZ', {
      timeZone: 'Asia/Tashkent',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(isoStr)) + ' (Toshkent)';
  } catch {
    return String(isoStr).slice(0, 16).replace('T', ' ');
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function tgCall(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json().catch(() => ({ ok: false }));
}

async function fetchLatestReleaseInfo() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'COFCLIENT-TelegramBot/1.0'
  };

  let releaseName = 'COFCLIENT Launcher (Windows .exe)';
  let exeUrl = FALLBACK_EXE_URL;
  let sizeMb = null;
  let updatedAt = null;
  let releaseBody = '';
  let latestCommitMsg = '';
  let latestCommitDate = null;

  try {
    const r = await fetch(`https://api.github.com/repos/${GH_REPO}/releases/latest`, { headers });
    if (r.ok) {
      const rel = await r.json();
      if (rel.name) releaseName = rel.name;
      if (rel.body) releaseBody = String(rel.body).trim().slice(0, 280);
      const asset = Array.isArray(rel.assets)
        ? rel.assets.find((a) => String(a.name || '').toLowerCase().endsWith('.exe'))
        : null;
      if (asset) {
        if (asset.browser_download_url) exeUrl = asset.browser_download_url;
        if (typeof asset.size === 'number' && asset.size > 0) {
          sizeMb = (asset.size / (1024 * 1024)).toFixed(1);
        }
        updatedAt = asset.updated_at || rel.published_at || rel.created_at;
      } else {
        updatedAt = rel.published_at || rel.created_at;
      }
    }
  } catch {
    // Use fallback link if GitHub API is unreachable
  }

  try {
    const c = await fetch(`https://api.github.com/repos/${GH_REPO}/commits/main`, { headers });
    if (c.ok) {
      const commit = await c.json();
      const rawMsg = commit?.commit?.message || '';
      latestCommitMsg = rawMsg.split('\n')[0].trim().slice(0, 140);
      latestCommitDate = commit?.commit?.committer?.date || commit?.commit?.author?.date || null;
    }
  } catch {
    // Optional metadata
  }

  return { releaseName, exeUrl, sizeMb, updatedAt, releaseBody, latestCommitMsg, latestCommitDate };
}

function mainKeyboard() {
  return {
    inline_keyboard: [
      [{ text: '🚀 COFCLIENT Web App ochish', web_app: { url: WEBAPP_URL } }],
      [{ text: '🌐 Saytni Safari / Chrome da ochish', url: WEBAPP_URL }],
      [{ text: "🇺🇿 O'zbek Serverlari", web_app: { url: SERVERS_URL } }],
      [{ text: '⬇️ Yuklab olish (.exe)', callback_data: 'download' }],
      [{ text: '💬 Yordam (@cofeature)', url: SUPPORT_URL }]
    ]
  };
}

async function sendDownloadMessage(token, chatId) {
  const info = await fetchLatestReleaseInfo();
  const lines = [
    `<b>⬇️ ${escapeHtml(info.releaseName)}</b>`,
    '',
    info.sizeMb ? `📦 <b>Hajmi:</b> ${info.sizeMb} MB` : null,
    info.updatedAt ? `🕒 <b>Fayl yangilangan:</b> ${escapeHtml(formatUzTime(info.updatedAt))}` : null,
    info.latestCommitDate ? `🔄 <b>Oxirgi yangilanish:</b> ${escapeHtml(formatUzTime(info.latestCommitDate))}` : null,
    info.latestCommitMsg ? `✨ <b>O'zgarish:</b> ${escapeHtml(info.latestCommitMsg)}` : null,
    info.releaseBody ? `\n📝 ${escapeHtml(info.releaseBody)}` : null,
    '',
    "Windows uchun o'rnatuvchini quyidagi tugmadan yuklab oling:"
  ].filter(Boolean);

  await tgCall(token, 'sendMessage', {
    chat_id: chatId,
    text: lines.join('\n'),
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: {
      inline_keyboard: [
        [{ text: '⬇️ COFCLIENT-Setup.exe yuklab olish', url: info.exeUrl }],
        [{ text: '📋 Reliz sahifasi', url: RELEASE_PAGE_URL }],
        [{ text: '🚀 Web App ochish', web_app: { url: WEBAPP_URL } }]
      ]
    }
  });
}

module.exports = async function handler(req, res) {
  const token = process.env.TELEGRAM_BOT_TOKEN || '';

  if (req.method === 'GET') {
    const wantSetup = (req.query && (req.query.setup === '1' || req.query.setup === 'true'))
      || String(req.url || '').includes('setup=1');

    if (wantSetup) {
      if (!token) {
        return res.status(500).json({ ok: false, error: 'TELEGRAM_BOT_TOKEN is not configured' });
      }
      const webhookUrl = 'https://cofclient.vercel.app/api/telegram';
      const [me, wh, cmds] = await Promise.all([
        tgCall(token, 'getMe', {}),
        tgCall(token, 'setWebhook', { url: webhookUrl, drop_pending_updates: true }),
        tgCall(token, 'setMyCommands', {
          commands: [
            { command: 'start', description: 'Bosh menyu va Web App' },
            { command: 'download', description: "Eng so'nggi versiya va yuklab olish" },
            { command: 'servers', description: "O'zbek Minecraft serverlari" },
            { command: 'help', description: 'Yordam (@cofeature)' }
          ]
        })
      ]);
      return res.status(200).json({
        ok: Boolean(me.ok && wh.ok),
        bot: me.result?.username || null,
        webhook: wh,
        commands: cmds
      });
    }

    return res.status(200).json({
      ok: true,
      service: 'cofclient-telegram-bot',
      configured: Boolean(token)
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  if (!token) {
    return res.status(500).json({ ok: false, error: 'TELEGRAM_BOT_TOKEN is not configured' });
  }

  try {
    const update = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

    // Handle inline button click
    if (update.callback_query) {
      const cq = update.callback_query;
      const chatId = cq.message?.chat?.id;
      await tgCall(token, 'answerCallbackQuery', { callback_query_id: cq.id });
      if (cq.data === 'download' && chatId) {
        await sendDownloadMessage(token, chatId);
      }
      return res.status(200).json({ ok: true });
    }

    // Handle text messages
    const msg = update.message;
    if (!msg || !msg.chat?.id) {
      return res.status(200).json({ ok: true });
    }

    const chatId = msg.chat.id;
    const text = String(msg.text || '').trim();
    const cmd = text.split(/\s+/)[0].split('@')[0].toLowerCase();

    if (cmd === '/start') {
      const firstName = escapeHtml(msg.from?.first_name || "o'yinchi");
      await tgCall(token, 'sendMessage', {
        chat_id: chatId,
        text:
          `Salom, <b>${firstName}</b>! 🎮\n\n` +
          `<b>COFCLIENT</b> rasmiy botiga xush kelibsiz.\n` +
          `• Web App orqali skin, plash va <b>🇺🇿 O'zbek Serverlari</b> ga kiring.\n` +
          `• <b>Google orqali kirish</b> uchun <b>Saytni Safari / Chrome da ochish</b> tugmasini bosing (Telegram ichki oynasida Google xavfsizlik sababli kirishni bloklaydi).\n` +
          `• <b>Yuklab olish</b> tugmasidan eng so'nggi <code>.exe</code> va yangilanish ma'lumotini oling.`,
        parse_mode: 'HTML',
        reply_markup: mainKeyboard()
      });
    } else if (cmd === '/download' || cmd === '/yuklash') {
      await sendDownloadMessage(token, chatId);
    } else if (cmd === '/servers' || cmd === '/serverlar') {
      await tgCall(token, 'sendMessage', {
        chat_id: chatId,
        text:
          "<b>🇺🇿 O'zbek Minecraft Serverlari</b>\n\n" +
          "27 ta tekshirilgan o'zbek serveri, real-time online o'yinchilar soni va rasmiy logotiplar:",
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: "🇺🇿 Serverlarni ko'rish (Web App)", web_app: { url: SERVERS_URL } }],
            [{ text: '⬇️ Launcher yuklab olish', callback_data: 'download' }]
          ]
        }
      });
    } else if (cmd === '/help' || cmd === '/yordam') {
      await tgCall(token, 'sendMessage', {
        chat_id: chatId,
        text:
          '<b>COFCLIENT bot buyruqlari:</b>\n' +
          '/start — Bosh menyu va Web App\n' +
          '/download — Eng so\'nggi launcher va yangilanish ma\'lumoti\n' +
          "/servers — 🇺🇿 O'zbek Minecraft serverlari\n" +
          '/help — Yordam\n\n' +
          'Savollar uchun: @cofeature',
        parse_mode: 'HTML',
        reply_markup: mainKeyboard()
      });
    } else {
      await tgCall(token, 'sendMessage', {
        chat_id: chatId,
        text: "Kerakli bo'limni quyidagi tugmalardan tanlang 👇",
        reply_markup: mainKeyboard()
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[telegram-bot] error:', err);
    return res.status(200).json({ ok: true });
  }
};
