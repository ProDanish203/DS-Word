import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { TOKEN_KEY } from "@/lib/constants";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const publicPaths = [
    "/sign-in",
    "/sign-up",
    "/forgot-password",
    "/reset-password",
  ];
  const privatePaths = ["/"];

  const isPublicPath = publicPaths.includes(path);
  const isPrivatePath = privatePaths.includes(path);
  const token = request.cookies.get(TOKEN_KEY)?.value ?? "";

  if (isPrivatePath && token) {
    return NextResponse.next();
  }

  if (isPublicPath && token) {
    return NextResponse.redirect(new URL("/", request.nextUrl));
  }

  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL("/sign-in", request.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/sign-in",
    "/sign-up",
    "/forgot-password",
    "/reset-password",
    "/documents",
    "/invites",
    "/trash",
    "/notifications",
    "/profile",
  ],
};
