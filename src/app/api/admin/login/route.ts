import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifyAdminPassword,
} from "@/lib/auth";
import { loginRateLimiter } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = loginRateLimiter.check(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Muitas tentativas de login. Aguarde alguns minutos antes de tentar novamente.",
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as { password?: string };
    const password = typeof body.password === "string" ? body.password : "";

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { ok: false, error: "Senha incorreta." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const response = NextResponse.json({ ok: true });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Requisição inválida." },
      { status: 400 }
    );
  }
}
