// structurally matches @a2zb/types's AuthSession
type CookieSession = { id: string; expiresAt: Date };

type SessionCookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  expires: Date;
  sameSite: "lax";
  path: string;
};

// typed structurally instead of against `NextResponse`, so it works with
// whichever `next` version the app has installed
type ResponseWithCookies = {
  cookies: {
    set(name: string, value: string, options: SessionCookieOptions): unknown;
  };
};

export function setSessionCookie<TResponse extends ResponseWithCookies>(
  response: TResponse,
  session: CookieSession,
  { name = "session" }: { name?: string } = {},
): TResponse {
  response.cookies.set(name, session.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: session.expiresAt,
    sameSite: "lax",
    path: "/",
  });

  return response;
}
