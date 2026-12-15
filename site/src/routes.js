export function parseRoute(hash = '') {
  const raw = hash.replace(/^#\/?/, '')
  const queryStart = raw.indexOf('?')
  const pathname = queryStart < 0 ? raw : raw.slice(0, queryStart)
  const query = new URLSearchParams(queryStart < 0 ? '' : raw.slice(queryStart + 1))
  const path = pathname.split('/').filter(Boolean).map(segment => {
    try {
      return decodeURIComponent(segment)
    } catch {
      return segment
    }
  })

  return { path, query, href: hash || '#/' }
}

export function routeHref(segments = [], query) {
  const pathname = segments.map(encodeURIComponent).join('/')
  const search = new URLSearchParams(query).toString()

  return `#/${pathname}${search ? `?${search}` : ''}`
}
