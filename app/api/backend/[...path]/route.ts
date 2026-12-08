import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

async function proxy(request: NextRequest) {
  const backend = process.env.BACKEND_URL ?? "http://localhost:8080";
  const path = request.nextUrl.pathname.replace(/^\/api\/backend/, "");
  if (path === "/auth/logout") {
    const response = NextResponse.json({ success: true });
    response.cookies.set("chessverse_token", "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true",
      path: "/",
      maxAge: 0,
    });
    return response;
  }

  if (path === "/auth/me" && !request.cookies.has("chessverse_token") && !request.headers.has("authorization")) {
    return NextResponse.json({ authenticated: false });
  }

  const target = new URL(`/api${path}${request.nextUrl.search}`, backend);
  const headers = new Headers();
  for (const header of ["authorization", "content-type", "accept"]) {
    const value = request.headers.get(header);
    if (value) headers.set(header, value);
  }
  if (!headers.has("authorization")) {
    const token = request.cookies.get("chessverse_token")?.value;
    if (token) headers.set("authorization", `Bearer ${token}`);
  }

  const body = request.method === "GET" || request.method === "HEAD"
    ? undefined
    : await request.arrayBuffer();
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body,
    cache: "no-store",
  });
  const responseHeaders = new Headers();
  const contentType = upstream.headers.get("content-type");
  if (contentType) responseHeaders.set("content-type", contentType);

  if (path === "/auth/login" || path === "/auth/register") {
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json(data, { status: upstream.status });
    const token = typeof data.token === "string" ? data.token : null;
    if (!token) return NextResponse.json({ message: "Authentifizierung fehlgeschlagen." }, { status: 502 });
    const { token: _token, ...publicData } = data;
    const response = NextResponse.json(publicData, { status: upstream.status });
    response.cookies.set("chessverse_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.COOKIE_SECURE === "true",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  }

  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}

export const GET = proxy;
export const POST = proxy;
