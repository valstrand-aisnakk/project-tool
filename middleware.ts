import { NextResponse, type NextRequest } from "next/server"
import { LAST_AREA_COOKIE } from "@/lib/cookies"
import { updateSession } from "@/lib/supabase/middleware"

const PUBLIC_PATHS = new Set(["/login", "/auth/callback", "/auth/signout"])
const RESERVED_FIRST_SEGMENTS = new Set([
  "areas",
  "auth",
  "invite",
  "login",
  "api",
])

function isPublicPath(pathname: string) {
  if (PUBLIC_PATHS.has(pathname)) return true
  if (pathname.startsWith("/invite/")) return true
  return false
}

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const { pathname } = request.nextUrl

  if (!user && !isPublicPath(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.search = ""
    url.searchParams.set("next", pathname + request.nextUrl.search)
    return NextResponse.redirect(url)
  }

  if (user && pathname === "/login") {
    const url = request.nextUrl.clone()
    url.pathname = "/"
    return NextResponse.redirect(url)
  }

  // Cookie writes aren't allowed in Server Components / Layouts, so the
  // last-area cookie is maintained here. We only set it when the URL points
  // to a real area path (first segment that isn't a reserved route).
  if (user) {
    const firstSegment = pathname.split("/").filter(Boolean)[0]
    if (firstSegment && !RESERVED_FIRST_SEGMENTS.has(firstSegment)) {
      const existing = request.cookies.get(LAST_AREA_COOKIE)?.value
      if (existing !== firstSegment) {
        supabaseResponse.cookies.set(LAST_AREA_COOKIE, firstSegment, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          secure: process.env.NODE_ENV === "production",
        })
      }
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
