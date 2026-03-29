import * as dotenv from 'dotenv'
import * as http from 'http'
import { Telegraf } from 'telegraf'
import { handleBroadcastCallback, handleBroadcastText, startBroadcast } from './handlers/broadcast'
import { handleDeveloper } from './handlers/developer'
import { handleHelp } from './handlers/help'
import { handleStart } from './handlers/start'

dotenv.config()

const botToken = process.env.BOT_TOKEN
const webhookUrl = process.env.WEBHOOK_URL?.trim()

if (!botToken) {
  throw new Error('BOT_TOKEN is required')
}

const bot = new Telegraf(botToken)
const port = Number(process.env.PORT || 3000)

async function setupCommands() {
  await bot.telegram.setMyCommands([
    { command: 'start', description: 'Главное меню' },
    { command: 'broadcast', description: 'Рассылка по шаблону' },
    { command: 'help', description: 'Инструкция' },
    { command: 'developer', description: 'Связаться с разработчиком' },
  ])
}

bot.start(handleStart)
bot.command('help', handleHelp)
bot.command('developer', handleDeveloper)
bot.command('broadcast', startBroadcast)

bot.on('callback_query', async (ctx) => {
  try {
    await handleBroadcastCallback(ctx, bot)
  } catch (error) {
    console.error('Callback error:', error)
    await ctx.reply('Что-то пошло не так. Попробуйте еще раз.')
  }
})

bot.on('text', async (ctx, next) => {
  try {
    const handled = await handleBroadcastText(ctx)
    if (!handled) {
      await next()
    }
  } catch (error) {
    console.error('Text handler error:', error)
    await ctx.reply('Не удалось обработать сообщение. Попробуйте еще раз.')
  }
})

async function main() {
  await setupCommands()

  if (webhookUrl) {
    const webhookPath = new URL(webhookUrl).pathname || '/telegram/webhook'
    await bot.telegram.setWebhook(webhookUrl)

    const webhookHandler = bot.webhookCallback(webhookPath)
    const server = http.createServer((req, res) => {
      const requestPath = new URL(req.url || '/', 'http://localhost').pathname

      if (req.method === 'POST' && requestPath === webhookPath) {
        void webhookHandler(req, res)
        return
      }

      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('Masterflow bot is running')
    })

    server.listen(port, () => {
      console.log(`Masterflow bot started in webhook mode on port ${port}`)
    })
    return
  }

  await bot.launch()
  console.log('Masterflow bot started in polling mode')
}

main().catch((error) => {
  console.error('Bot startup error:', error)
  process.exit(1)
})

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
