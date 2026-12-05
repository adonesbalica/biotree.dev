const reservedUsernames = new Set([
  'about',
  'account',
  'admin',
  'api',
  'auth',
  'billing',
  'dashboard',
  'features',
  'favicon.ico',
  'help',
  'home',
  'login',
  'logout',
  'privacy',
  'profile',
  'pricing',
  'register',
  'robots.txt',
  'settings',
  'signup',
  'sitemap.xml',
  'static',
  'support',
  'terms',
  'www',
  '_next',
])

export function isReservedUsername(username: string) {
  return reservedUsernames.has(username.trim().toLowerCase())
}
