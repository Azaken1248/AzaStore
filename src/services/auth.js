const AUTH_USERS_KEY = 'eshoppingapp-auth-users-v1'
const AUTH_SESSION_KEY = 'eshoppingapp-auth-session-v1'

function readUsers() {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(AUTH_USERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeUsers(users) {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users))
  } catch {
    // Ignore storage write errors.
  }
}

function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase()
}

function toSessionUser(user) {
  if (!user) return null

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
  }
}

function writeSession(user) {
  if (typeof window === 'undefined') return

  try {
    if (!user) {
      window.localStorage.removeItem(AUTH_SESSION_KEY)
      return
    }

    window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(toSessionUser(user)))
  } catch {
    // Ignore storage write errors.
  }
}

export function getCurrentUser() {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw)
    if (!parsed?.email) return null

    return {
      id: parsed.id,
      fullName: parsed.fullName,
      email: normalizeEmail(parsed.email),
    }
  } catch {
    return null
  }
}

export function signupWithEmail({ fullName, email, password }) {
  const cleanedName = String(fullName || '').trim()
  const cleanedEmail = normalizeEmail(email)
  const cleanedPassword = String(password || '')

  if (cleanedName.length < 2) {
    return { ok: false, error: 'Name must have at least 2 characters.' }
  }

  if (!/^\S+@\S+\.\S+$/.test(cleanedEmail)) {
    return { ok: false, error: 'Enter a valid email address.' }
  }

  if (cleanedPassword.length < 6) {
    return { ok: false, error: 'Password must have at least 6 characters.' }
  }

  const users = readUsers()
  const existingUser = users.find((user) => normalizeEmail(user.email) === cleanedEmail)

  if (existingUser) {
    return { ok: false, error: 'An account with this email already exists.' }
  }

  const user = {
    id: `usr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    fullName: cleanedName,
    email: cleanedEmail,
    password: cleanedPassword,
    createdAt: new Date().toISOString(),
  }

  writeUsers([user, ...users])
  writeSession(user)

  return { ok: true, user: toSessionUser(user) }
}

export function loginWithEmail({ email, password }) {
  const cleanedEmail = normalizeEmail(email)
  const cleanedPassword = String(password || '')

  const users = readUsers()
  const matchedUser = users.find(
    (user) => normalizeEmail(user.email) === cleanedEmail && user.password === cleanedPassword,
  )

  if (!matchedUser) {
    return { ok: false, error: 'Invalid email or password.' }
  }

  writeSession(matchedUser)
  return { ok: true, user: toSessionUser(matchedUser) }
}

export function logoutCurrentUser() {
  writeSession(null)
}
