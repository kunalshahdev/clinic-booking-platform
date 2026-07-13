export function formatAuthError(err: unknown) {
  const message = err instanceof Error ? err.message : String(err || 'Failed to sign in')
  const lower = message.toLowerCase()

  if (lower.includes('email not confirmed')) {
    return 'Email is not confirmed. Confirm the staff user in Supabase Auth > Users, or disable email confirmation for testing.'
  }

  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password.'
  }

  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Could not reach Supabase. Check your project URL, anon key, and network connection.'
  }

  return message
}
