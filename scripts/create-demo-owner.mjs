import process from 'node:process'
import { createClient } from '@supabase/supabase-js'

const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'DEMO_OWNER_EMAIL', 'DEMO_OWNER_PASSWORD']
const missing = required.filter((name) => !process.env[name])

if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}`)
  process.exit(1)
}

if (process.env.DEMO_OWNER_PASSWORD.length < 12) {
  console.error('DEMO_OWNER_PASSWORD must contain at least 12 characters.')
  process.exit(1)
}

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const { data: created, error: createError } = await supabase.auth.admin.createUser({
  email: process.env.DEMO_OWNER_EMAIL,
  password: process.env.DEMO_OWNER_PASSWORD,
  email_confirm: true,
  user_metadata: { display_name: 'Demo Clinic Owner', portfolio_demo: true },
})

let user = created?.user
if (createError) {
  const { data: users, error: listError } = await supabase.auth.admin.listUsers()
  if (listError) throw listError
  user = users.users.find((candidate) => candidate.email === process.env.DEMO_OWNER_EMAIL)
  if (!user) throw createError
  const { error: updateError } = await supabase.auth.admin.updateUserById(user.id, {
    password: process.env.DEMO_OWNER_PASSWORD,
    email_confirm: true,
  })
  if (updateError) throw updateError
}

const { error: roleError } = await supabase.from('admin_roles').upsert({
  user_id: user.id,
  role: 'owner',
  doctor_id: null,
})
if (roleError) throw roleError

console.log(`Demo owner is ready: ${user.email}`)
