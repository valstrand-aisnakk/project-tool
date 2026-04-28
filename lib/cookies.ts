import { cookies } from "next/headers"

export const LAST_AREA_COOKIE = "furunes_last_area"

export async function getLastAreaSlug(): Promise<string | null> {
  const store = await cookies()
  return store.get(LAST_AREA_COOKIE)?.value ?? null
}

export async function setLastAreaSlug(slug: string): Promise<void> {
  const store = await cookies()
  store.set(LAST_AREA_COOKIE, slug, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === "production",
  })
}

export async function clearLastAreaSlug(): Promise<void> {
  const store = await cookies()
  store.delete(LAST_AREA_COOKIE)
}
