import { Context } from 'telegraf'
import { startMenu } from '../menus'
import { saveUser } from '../services/supabase'

const WELCOME_TEXT = [
  'Добро пожаловать в Masterflow 🌸',
  '',
  'Удобная запись к мастеру прямо в Telegram.',
  'В одном мини-приложении:',
  '• каталог услуг',
  '• выбор удобного времени',
  '• мои записи и уведомления',
  '',
  'Нажмите «Записаться», чтобы открыть приложение.',
].join('\n')

export async function handleStart(ctx: Context) {
  const user = ctx.from

  if (!user) {
    return
  }

  await saveUser({
    tg_id: String(user.id),
    first_name: user.first_name,
    last_name: user.last_name,
    username: user.username,
  })

  await ctx.reply(WELCOME_TEXT, startMenu)
}
