const SUPPORT_TICKETS_STORAGE_KEY = 'eshoppingapp-support-tickets-v1'

function readTickets() {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(SUPPORT_TICKETS_STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeTickets(tickets) {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(SUPPORT_TICKETS_STORAGE_KEY, JSON.stringify(tickets))
  } catch {
    // Ignore storage write errors.
  }
}

function normalizeEmail(value = '') {
  return String(value).trim().toLowerCase()
}

export function getSupportTickets() {
  return readTickets().sort((left, right) => {
    const leftTime = new Date(left.createdAt || 0).getTime()
    const rightTime = new Date(right.createdAt || 0).getTime()
    return rightTime - leftTime
  })
}

export function getSupportTicketsByOwner(ownerEmail) {
  const email = normalizeEmail(ownerEmail)
  if (!email) return []

  return getSupportTickets().filter((ticket) => normalizeEmail(ticket.ownerEmail) === email)
}

export function createSupportTicket(payload) {
  if (!payload || typeof payload !== 'object') return null

  const nextTicket = {
    id: `tkt_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'Open',
    category: payload.category || 'General',
    priority: payload.priority || 'Medium',
    subject: payload.subject || 'Support Request',
    message: payload.message || '',
    contactName: payload.contactName || '',
    contactEmail: normalizeEmail(payload.contactEmail),
    ownerEmail: normalizeEmail(payload.ownerEmail || payload.contactEmail),
  }

  const existing = getSupportTickets()
  writeTickets([nextTicket, ...existing])
  return nextTicket
}
