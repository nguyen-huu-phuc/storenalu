export function getMediaUrl(url?: string | null): string | null {
  if (!url) return null

  const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
  if (!backendUrl) return url

  try {
    const bu = new URL(backendUrl)

    if (url.startsWith("/static/")) {
      return new URL(url, bu.origin).toString()
    }

    const u = new URL(url)

    if (
      u.hostname === "localhost" ||
      u.hostname === "127.0.0.1" ||
      u.hostname === "0.0.0.0"
    ) {
      u.protocol = bu.protocol
      u.hostname = bu.hostname
      u.port = bu.port || ""
      return u.toString()
    }
  } catch {}

  return url
}
