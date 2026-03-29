import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

export async function saveUser(user: {
  tg_id: string
  first_name?: string
  last_name?: string
  username?: string
}) {
  const { error } = await supabase
    .from('bot_users')
    .upsert(
      {
        tg_id: user.tg_id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        last_active: new Date().toISOString(),
      },
      { onConflict: 'tg_id' }
    )

  if (error) {
    throw error
  }
}

export async function getAllUsers() {
  const { data, error } = await supabase
    .from('bot_users')
    .select('tg_id')

  if (error) {
    throw error
  }

  return data ?? []
}

export function isAdmin(tgId: string) {
  const adminIds = process.env.ADMIN_TG_ID
    ?.split(',')
    .map((id) => id.trim()) ?? []

  return adminIds.includes(tgId)
}
