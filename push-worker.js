// Web Push listeners imported by the generated Workbox worker.

function notificationBody(data) {
  if (!data) return
  let payload
  try {
    payload = data.json()
  } catch {
    return // The server contract accepts JSON only.
  }
  if (!payload || Object.keys(payload).length !== 1) return
  if (payload.kind === 'program-update') return 'A program update is ready to review.'
  if (payload.kind === 'coach-reply') return 'A coach reply is ready to review.'
}

self.addEventListener('push', (event) => {
  const body = notificationBody(event.data)
  if (body) event.waitUntil(self.registration.showNotification('Lifting App', { body }))
})

async function focusAppOrOpenHome() {
  const home = new URL(self.registration.scope)
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  for (const client of windows) {
    const address = new URL(client.url)
    if (address.origin !== home.origin || address.pathname !== home.pathname) continue
    try {
      // Leave an open workout, including any unsaved input, where the person left it.
      await client.focus()
      return
    } catch {
      // A tab may close between listing and focusing it. Try another before opening Home.
    }
  }
  await self.clients.openWindow(new URL('#/', home).href)
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(focusAppOrOpenHome())
})
