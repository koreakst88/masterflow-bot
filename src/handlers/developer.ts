import * as dotenv from 'dotenv'
import { Context } from 'telegraf'

dotenv.config()

const developerUsername = (process.env.DEVELOPER_USERNAME || 'koreakim88').replace(/^@/, '')

const DEVELOPER_TEXT = [
  'Связаться с разработчиком',
  '',
  `Telegram: @${developerUsername}`,
  `Ссылка: https://t.me/${developerUsername}`,
].join('\n')

export async function handleDeveloper(ctx: Context) {
  await ctx.reply(DEVELOPER_TEXT)
}
