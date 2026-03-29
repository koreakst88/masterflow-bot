import { Context, Markup, Telegraf } from 'telegraf'
import { broadcastConfirmMenu, broadcastTemplateMenu } from '../menus'
import { getAllUsers, isAdmin } from '../services/supabase'
import { sendNotification } from '../services/notifications'
import { BroadcastState, BroadcastTemplateKey } from '../types'

const TEMPLATES: Record<BroadcastTemplateKey, string> = {
  template1: '🔥 Окошко сегодня\n💅 Услуга: {service}\n🕐 Время: {time}',
  template2: '🌸 Акция недели\n✨ {offer}',
  template3: 'Напоминание\n📅 {date}\n🕐 {time}',
}

const TEMPLATE_FIELDS: Record<BroadcastTemplateKey, string[]> = {
  template1: ['service', 'time'],
  template2: ['offer'],
  template3: ['date', 'time'],
}

const FIELD_LABELS: Record<string, string> = {
  service: 'Введите название услуги',
  time: 'Введите время',
  offer: 'Введите текст акции',
  date: 'Введите дату',
}

const stateStore = new Map<number, BroadcastState>()

function renderTemplate(template: string, fields: Record<string, string>) {
  return Object.entries(fields).reduce(
    (result, [key, value]) => result.split(`{${key}}`).join(value),
    template
  )
}

export function getBroadcastState(userId: number) {
  return stateStore.get(userId)
}

export function clearBroadcastState(userId: number) {
  stateStore.delete(userId)
}

export async function startBroadcast(ctx: Context) {
  if (!ctx.from) return

  stateStore.set(ctx.from.id, {
    step: 'template',
    templateKey: 'template1',
    template: TEMPLATES.template1,
    fields: {},
    fieldKeys: TEMPLATE_FIELDS.template1,
    currentFieldIndex: 0,
    preview: '',
  })

  await ctx.reply('Выберите шаблон рассылки', broadcastTemplateMenu)
}

export async function handleBroadcastCallback(ctx: Context, bot: Telegraf) {
  const callbackQuery = ctx.callbackQuery

  if (!ctx.from || !callbackQuery || !('data' in callbackQuery)) return

  const action = callbackQuery.data
  const userId = ctx.from.id

  if (action === 'broadcast:cancel') {
    clearBroadcastState(userId)
    await ctx.answerCbQuery('Рассылка отменена')
    await ctx.reply('Рассылка отменена')
    return
  }

  if (action.startsWith('broadcast:template')) {
    const templateKey = action.replace('broadcast:', '') as BroadcastTemplateKey
    const fieldKeys = TEMPLATE_FIELDS[templateKey]
    const state: BroadcastState = {
      step: 'field',
      templateKey,
      template: TEMPLATES[templateKey],
      fields: {},
      fieldKeys,
      currentFieldIndex: 0,
      preview: '',
    }

    stateStore.set(userId, state)

    await ctx.answerCbQuery()
    await ctx.reply(FIELD_LABELS[fieldKeys[0]])
    return
  }

  if (action === 'broadcast:send') {
    const state = stateStore.get(userId)

    if (!state || state.step !== 'confirm') {
      await ctx.answerCbQuery('Нет данных для отправки')
      return
    }

    if (!isAdmin(String(userId))) {
      await ctx.answerCbQuery('Только администратор может отправить рассылку')
      return
    }

    await ctx.answerCbQuery('Начинаем отправку')

    const users = await getAllUsers()
    let sent = 0
    let failed = 0

    for (const user of users) {
      try {
        await sendNotification(bot, String(user.tg_id), state.preview)
        sent += 1
      } catch (error) {
        failed += 1
      }

      await new Promise((resolve) => setTimeout(resolve, 50))
    }

    clearBroadcastState(userId)
    await ctx.reply(`Рассылка завершена.\n\nОтправлено: ${sent}\nНе доставлено: ${failed}`)
  }
}

export async function handleBroadcastText(ctx: Context) {
  const message = ctx.message

  if (!ctx.from || !message || !('text' in message)) return false

  const state = stateStore.get(ctx.from.id)

  if (!state || state.step !== 'field') {
    return false
  }

  const fieldKey = state.fieldKeys[state.currentFieldIndex]
  state.fields[fieldKey] = message.text.trim()

  const nextIndex = state.currentFieldIndex + 1

  if (nextIndex < state.fieldKeys.length) {
    state.currentFieldIndex = nextIndex
    stateStore.set(ctx.from.id, state)
    await ctx.reply(FIELD_LABELS[state.fieldKeys[nextIndex]])
    return true
  }

  const preview = renderTemplate(state.template, state.fields)
  state.step = 'confirm'
  state.preview = preview
  stateStore.set(ctx.from.id, state)

  const canSend = isAdmin(String(ctx.from.id))
  await ctx.reply(
    [
      'Превью рассылки:',
      '',
      preview,
      '',
      canSend
        ? 'Если все верно, нажмите "Отправить".'
        : 'Отправка доступна только администратору.',
    ].join('\n'),
    broadcastConfirmMenu(canSend)
  )

  return true
}
