import { DEFAULT_ROUTE_AFTER_LOGIN } from '../constants'

/**
 * Where to go after logging in or registering: the `?redirect=` query param
 * (set by the auth guard), or the default route. Only same-app paths
 * (e.g. "/orders") are accepted, to avoid open redirects.
 * @param {unknown} redirect - route.query.redirect
 */
export function afterAuthPath(redirect) {
  const isInternalPath =
    typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
  return isInternalPath ? redirect : DEFAULT_ROUTE_AFTER_LOGIN
}
