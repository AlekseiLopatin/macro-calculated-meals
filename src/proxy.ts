import { NextRequest, NextResponse } from "next/server";

// Gates /admin behind HTTP Basic Auth. This is a stopgap for an internal,
// low-traffic order list — swap for real auth (Supabase Auth, etc.) before
// giving more than one or two people access to it.
export function proxy(req: NextRequest) {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    return new NextResponse("Admin login is not configured yet.", { status: 503 });
  }

  const authHeader = req.headers.get("authorization");
  if (authHeader) {
    const [scheme, encoded] = authHeader.split(" ");
    if (scheme === "Basic" && encoded) {
      const [user, pass] = Buffer.from(encoded, "base64").toString().split(":");
      if (user === username && pass === password) {
        return NextResponse.next();
      }
    }
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="MacroKin Admin"' },
  });
}

export const config = {
  matcher: "/admin/:path*",
};
