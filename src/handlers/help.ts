import * as dotenv from 'dotenv'
import { Context } from 'telegraf'
import { Markup } from 'telegraf'

dotenv.config()

const developerUsername = process.env.DEVELOPER_USERNAME || 'koreakim88'

const HELP_TEXT = [
  'Masterflow Bot',
  '',
  'Что умеет бот:',
  '• открыть мини-приложение для записи',
  '• показать превью рассылки по шаблону',
  '• помочь связаться с разработчиком',
  '',
  'Команды:',
  '• /start — открыть главное меню',
  '• /broadcast — создать рассылку',
  '• /help — инструкция',
  '',
  `Связаться с разработчиком: @${developerUsername}`,
].join('\n')

export async function handleHelp(ctx: Context) {
  await ctx.reply(
    HELP_TEXT,
    Markup.inlineKeyboard([
      Markup.button.url('Связаться с разработчиком', `https://t.me/${developerUsername}`),
    ]),
  )
}
