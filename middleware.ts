import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Portão das rotas privadas: sem sessão, vai para /login.
// Também renova o cookie da sessão a cada pedido (por isso cria o cliente aqui, com o cookie do pedido).
export async function middleware(req: NextRequest) {
  let resposta = NextResponse.next({ request: req });

  const db = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(lista) {
          lista.forEach(({ name, value }) => req.cookies.set(name, value));
          resposta = NextResponse.next({ request: req });
          lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));
  return resposta;
}

export const config = {
  matcher: ["/lancamentos/:path*", "/dashboard/:path*"],
};
