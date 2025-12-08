import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
    const isLoggedIn = !!req.auth;
    const isOnDashboard = req.nextUrl.pathname.startsWith("/workflows") ||
        req.nextUrl.pathname.startsWith("/chat") ||
        req.nextUrl.pathname.startsWith("/knowledge") ||
        req.nextUrl.pathname.startsWith("/playground") ||
        req.nextUrl.pathname.startsWith("/templates");

    if (isOnDashboard) {
        if (isLoggedIn) return NextResponse.next();
        return NextResponse.redirect(new URL("/login", req.nextUrl));
    } else if (isLoggedIn) {
        // Optional: Redirect logged-in users away from login/register pages
        // if (req.nextUrl.pathname === "/login" || req.nextUrl.pathname === "/register") {
        //   return NextResponse.redirect(new URL("/workflows", req.nextUrl));
        // }
    }
    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
