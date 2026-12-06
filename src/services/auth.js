// Local demo: no external authentication connection is used.

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isAuthConfigured = true; // Local-only demo authentication; no Supabase required
const client = null;

// LOCAL DEMO ONLY: accounts are scoped to this browser. This is NOT production security.
// Store salted password verifiers, never plaintext passwords. Browser storage is user-editable.
const USERS_KEY = 'vemilo-demo-users-v1';
const SESSION_KEY = 'vemilo-demo-session-v1';
const encoder = new TextEncoder();
const readUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); } catch { return {}; } };
const getDemoSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } };
const notify = (session) => window.dispatchEvent(new CustomEvent('vemilo-demo-auth', { detail: session }));
async function verifier(password, salt) {
  const bytes = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: encoder.encode(salt), iterations: 120000, hash: 'SHA-256' }, bytes, 256);
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('');
}
function createSession(email, name) {
  const session = { access_token: 'local-demo-only', user: { id: email, email, user_metadata: { full_name: name }, app_metadata: { provider: 'local-demo' } } };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  notify(session);
  return session;
}
export async function signUp(email, password, name) {
  const users = readUsers();
  if (users[email]) throw new Error('ACCOUNT_EXISTS');
  const salt = crypto.randomUUID();
  users[email] = { name, salt, verifier: await verifier(password, salt) };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return { session: createSession(email, name), user: { email } };
}
export async function signIn(email, password) {
  const user = readUsers()[email];
  if (!user || (await verifier(password, user.salt)) !== user.verifier) throw new Error('INVALID_DEMO_LOGIN');
  return createSession(email, user.name);
}
export async function resetPassword() { throw new Error('DEMO_RESET_UNAVAILABLE'); }
export async function getSession() { return getDemoSession(); }
export function onAuthChange(cb) {
  const listener = e => cb(e.detail);
  window.addEventListener('vemilo-demo-auth', listener);
  return () => window.removeEventListener('vemilo-demo-auth', listener);
}
export async function signOut() {
  localStorage.removeItem(SESSION_KEY);
  notify(null);
}

// Requires Google provider enabled in Supabase Authentication > Providers.
export async function signInWithGoogle() {
  if (!client) throw new Error('GOOGLE_REQUIRES_PROVIDER');
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  });
  if (error) throw error;
  return data;
}

// Server-authoritative admin check. Install admin-access.sql in Supabase SQL Editor.
export async function isAuthorizedAdmin() {
  if (!client) return false; // Admin login disabled in local demo mode.
  const { data, error } = await client.rpc('vemilo_is_admin');
  if (error) throw new Error('ADMIN_CHECK_UNAVAILABLE');
  return data === true;
}
