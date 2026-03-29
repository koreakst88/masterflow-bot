import { Telegraf } from 'telegraf'

export async function sendNotification(
  bot: Telegraf,
  tgId: string,
  message: string
) {
  try {
    await bot.telegram.sendMessage(tgId, message)
  } catch (error) {
    console.error(`Notification error for ${tgId}:`, error)
  }
}
