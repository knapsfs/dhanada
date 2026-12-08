let cachedCsrfToken = null

export async function getCsrfToken() {
  if (cachedCsrfToken) return cachedCsrfToken

  if (typeof window !== 'undefined' && window.csrf_token && window.csrf_token !== '{{ csrf_token }}') {
    cachedCsrfToken = window.csrf_token
    return cachedCsrfToken
  }

  if (typeof window !== 'undefined' && window.frappe?.csrf_token && window.frappe.csrf_token !== '{{ csrf_token }}') {
    cachedCsrfToken = window.frappe.csrf_token
    return cachedCsrfToken
  }

  try {
    const res = await fetch('/api/method/dhanada.api.get_chatbot_config', {
      credentials: 'include',
    })
    const data = await res.json()
    if (data?.message?.csrf_token) {
      cachedCsrfToken = data.message.csrf_token
      return cachedCsrfToken
    }
  } catch (e) {
    console.warn('Failed to fetch CSRF token:', e)
  }

  return ''
}

export function clearCsrfToken() {
  cachedCsrfToken = null
  if (typeof window !== 'undefined' && window.frappe) {
    window.frappe.csrf_token = null
  }
}
