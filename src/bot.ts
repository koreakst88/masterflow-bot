import * as dotenv from 'dotenv'
import { Telegraf } from 'telegraf'
import { handleBroadcastCallback, handleBroadcastText, startBroadcast } from './handlers/broadcast'
import { handleDeveloper } from './handlers/developer'
import { handleHelp } from './handlers/help'
import { handleStart } from './handlers/start'

dotenv.config()

const botToken = process.env.BOT_TOKEN

if (!botToken) {
  throw new Error('BOT_TOKEN is required')
}

const bot = new Telegraf(botToken)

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
  await bot.launch()
  console.log('Masterflow bot started')
}

main().catch((error) => {
  console.error('Bot startup error:', error)
  process.exit(1)
})

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))
