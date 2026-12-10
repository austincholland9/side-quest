import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPublicPath } from "@/lib/auth/next-path";
import { readSupabaseEnv } from "@/lib/env";
import { PATHNAME_HEADER } from "@/lib/pathname-header";


/**
 * Refreshes the Supabase session cookie on each request and sends signed-out
 * people to /login, except on public pages (sign-in, auth callbacks, invites).
 */
export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname + request.nextUrl.search;

  const next = () => {
    const headers = new Headers(request.headers);
    headers.set(PATHNAME_HEADER, path);
    return NextResponse.next({ request: { headers } });
  };

  let response = next();

  const env = readSupabaseEnv();
  // Before keys are configured the app still serves its pages.
  if (!env) return response;

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = next();
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  // Do not put code between createServerClient and getClaims: it verifies the
  // token and refreshes it when it is close to expiry.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (!signedIn && !isPublicPath(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    if (path !== "/") url.searchParams.set("next", path);
    const redirect = NextResponse.redirect(url);
    // Carry any cookie changes (for example a cleared session) to the redirect.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  // Return the response built by setAll so refreshed cookies reach the browser.
  return response;
}
