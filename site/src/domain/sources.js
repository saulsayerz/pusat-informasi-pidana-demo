/** Accept only supplied catalogue URLs on the official Indonesian regulations host. */
export function safeSourceUrl(value) {
  try {
    const url = new URL(String(value));
    if (url.protocol !== 'https:' || !['peraturan.go.id', 'www.peraturan.go.id'].includes(url.hostname.toLowerCase())) return '';
    if (url.username || url.password || (url.port && url.port !== '443')) return '';
    return url.href;
  } catch {
    return '';
  }
}
