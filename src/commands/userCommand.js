import { useThemeStore } from '../stores/themeStore'
import { supabase } from '../services/supabaseClient'

export async function userCommand(args, context) {
  if (args.length === 0) return { error: 'Usage: /user <theme|background|info> ...' }
  const subcmd = args[0].toLowerCase()
  const themeStore = useThemeStore()
  const { authStore } = context

  if (subcmd === 'theme') {
    const mode = args[1]?.toLowerCase()
    if (mode !== 'dark' && mode !== 'light') return { error: 'Usage: /user theme <dark|light>' }
    if ((mode === 'dark' && !themeStore.isDark) || (mode === 'light' && themeStore.isDark)) {
      themeStore.toggleTheme()
    }
    return { text: `Theme changed to ${mode} mode.` }
  }

  if (subcmd === 'background') {
    const url = args.slice(1).join(' ')
    if (!url) return { error: 'Usage: /user background <image_url>' }
    themeStore.setBackgroundImage(url)
    return { text: 'Background image set.' }
  }

  if (subcmd === 'info') {
    const user = authStore.user
    if (!user) return { error: 'Not logged in.' }
    const { data, error } = await supabase
      .from('profiles')
      .select('short_id')
      .eq('id', user.id)   // ✅ CORREGIDO
      .maybeSingle()
    const shortId = data?.short_id || 'N/A'
    return {
      text: `👤 User Info:\nEmail: ${user.email}\nUsername: ${user.user_metadata?.username || 'N/A'}\nShort UID: ${shortId}\nFull ID: ${user.id}\nMember since: ${new Date(user.created_at).toLocaleDateString()}`
    }
  }
  return { error: 'Unknown user subcommand.' }
}