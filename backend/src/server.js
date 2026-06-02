import 'dotenv/config'
import express from 'express'
import crypto from 'crypto'
import bot from './bot.js'
import { upsertUser, getUserCount, getAllUserIds } from './db.js'

const app = express()
app.use(express.json())

// ─── Telegram initData verification ──────────────────────────────────────────

function verifyInitData(initData) {
  try {
    const params = new URLSearchParams(initData)
    const hash = params.get('hash')
    if (!hash) return false
    params.delete('hash')

    const dataCheckString = [...params.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n')

    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(process.env.BOT_TOKEN)
      .digest()

    const expected = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex')

    return hash === expected
  } catch {
    return false
  }
}

function adminOnly(req, res, next) {
  if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
    return res.status(403).json({ ok: false, error: 'Forbidden' })
  }
  next()
}

// ─── Routes ──────────────────────────────────────────────────────────────────

// Mini App user registration
app.post('/api/register', (req, res) => {
  const { initData } = req.body || {}
  if (!initData) return res.status(400).json({ ok: false, error: 'initData required' })

  if (process.env.NODE_ENV !== 'development' && !verifyInitData(initData)) {
    return res.status(403).json({ ok: false, error: 'Invalid initData' })
  }

  try {
    const params = new URLSearchParams(initData)
    const user = JSON.parse(params.get('user') || '{}')
    if (user.id) {
      upsertUser({
        id: user.id,
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        username: user.username || '',
        language_code: user.language_code || '',
      })
    }
    return res.json({ ok: true })
  } catch {
    return res.status(500).json({ ok: false, error: 'Server error' })
  }
})

// Stats (admin)
app.get('/api/stats', adminOnly, (_req, res) => {
  res.json({ ok: true, users: getUserCount() })
})

// Broadcast to all users (admin)
app.post('/api/broadcast', adminOnly, async (req, res) => {
  const { message } = req.body || {}
  if (!message) return res.status(400).json({ ok: false, error: 'message required' })

  const ids = getAllUserIds()
  let sent = 0
  let failed = 0

  for (const id of ids) {
    try {
      await bot.telegram.sendMessage(id, message, { parse_mode: 'HTML' })
      sent++
    } catch {
      failed++
    }
    // Respect Telegram rate limit (~30 msg/sec)
    await new Promise(r => setTimeout(r, 40))
  }

  res.json({ ok: true, total: ids.length, sent, failed })
})

// Health check
app.get('/api/health', (_req, res) => res.json({ ok: true }))

// ─── Start ───────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 4000

if (process.env.WEBHOOK_DOMAIN) {
  const path = `/webhook/${process.env.BOT_TOKEN}`
  app.use(bot.webhookCallback(path))
  bot.telegram.setWebhook(`${process.env.WEBHOOK_DOMAIN}${path}`)
  console.log('Bot: webhook mode')
} else {
  bot.launch()
  console.log('Bot: polling mode')
}

app.listen(PORT, () => console.log(`Server on port ${PORT}`))

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
