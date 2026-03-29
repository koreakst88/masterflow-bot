import * as dotenv from 'dotenv'
import { Markup } from 'telegraf'

dotenv.config()

const TMA_URL = process.env.TMA_URL || 'https://masterflow-five.vercel.app'

export const startMenu = Markup.inlineKeyboard([
  [Markup.button.webApp('Записаться', TMA_URL)],
])

export const broadcastTemplateMenu = Markup.inlineKeyboard([
  [
    Markup.button.callback('🔥 Окошко сегодня', 'broadcast:template1'),
    Markup.button.callback('🌸 Акция недели', 'broadcast:template2'),
  ],
  [
    Markup.button.callback('📅 Напоминание', 'broadcast:template3'),
    Markup.button.callback('❌ Отмена', 'broadcast:cancel'),
  ],
])

export function broadcastConfirmMenu(canSend: boolean) {
  return Markup.inlineKeyboard(
    canSend
      ? [
          [
            Markup.button.callback('✅ Отправить', 'broadcast:send'),
            Markup.button.callback('❌ Отмена', 'broadcast:cancel'),
          ],
        ]
      : [
          [Markup.button.callback('❌ Отмена', 'broadcast:cancel')],
        ]
  )
}
