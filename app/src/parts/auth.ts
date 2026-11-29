/**
 * A demo sign-in for the prototype. The app opens already signed in; Sign out leads to the sign-in screen. The user name and
 * password live in the front-end code, so this is NOT real security: anyone who opens the page source can read them.
 * A real product needs a server.
 */
const DEMO_USER = { name: 'Burak', password: '123' }

const SIGNED_OUT_KEY = 'workspace-signed-out'

/** Checks a user name and password. Returns the user's display name when they match, otherwise null. The user name ignores case; the password does not. */
export const checkCredentials = (name: string, password: string): string | null =>
  name.trim().toLowerCase() === DEMO_USER.name.toLowerCase() && password === DEMO_USER.password ? DEMO_USER.name : null

/** The app opens signed in as the demo user; only an explicit sign-out (remembered for this browser tab) shows the sign-in screen. */
export const readSession = (): string | null => {
  try {
    return window.sessionStorage.getItem(SIGNED_OUT_KEY) === '1' ? null : DEMO_USER.name
  } catch {
    return DEMO_USER.name
  }
}

export const saveSession = (_name: string) => {
  try {
    window.sessionStorage.removeItem(SIGNED_OUT_KEY)
  } catch {
    // storage blocked: nothing to remember
  }
}

export const clearSession = () => {
  try {
    window.sessionStorage.setItem(SIGNED_OUT_KEY, '1')
  } catch {
    // storage blocked: the sign-in screen still shows until the page is reloaded
  }
}
