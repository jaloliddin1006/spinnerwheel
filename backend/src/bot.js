import { Telegraf, Markup } from 'telegraf'
import { upsertUser, getUserCount } from './db.js'

const bot = new Telegraf(process.env.BOT_TOKEN)

bot.command('start', async (ctx) => {
  const u = ctx.from
  upsertUser({
    id: u.id,
    first_name: u.first_name || '',
    last_name: u.last_name || '',
    username: u.username || '',
    language_code: u.language_code || '',
  })

  await ctx.replyWithHTML(
    `🎰 <b>Spinner Wheel</b>ga xush kelibsiz, <b>${u.first_name}</b>!\n\n` +
    `Quyidagi tugma orqali o'yinni boshlang 🎡`,
    Markup.keyboard([
      [Markup.button.webApp("🎡 O'yinni boshlash", process.env.WEBAPP_URL)],
    ]).resize(),
  )
})

bot.command('stats', async (ctx) => {
  const count = getUserCount()
  await ctx.reply(`📊 Jami foydalanuvchilar: ${count} ta`)
})

bot.command('help', async (ctx) => {
  await ctx.replyWithHTML(
    `<b>Spinner Wheel</b> buyruqlari:\n\n` +
    `/start — Ilovani boshlash\n` +
    `/stats — Foydalanuvchilar soni\n` +
    `/help — Yordam`,
  )
})

export default bot
