import { NextResponse, type NextRequest } from "next/server";

function withPath(url: URL, pathname: string): NextResponse {
  const nextUrl = new URL(url);
  nextUrl.pathname = pathname;
  return NextResponse.redirect(nextUrl);
}

export function proxy(req: NextRequest) {
  const { nextUrl } = req;
  const { pathname } = nextUrl;

  // Ignore Next internals and static assets
  if (pathname.startsWith("/_next") || pathname.includes(".")) {
    return NextResponse.next();
  }

  // Normalize to lowercase (users often type /MG, /SP)
  const lower = pathname.toLowerCase();
  if (lower !== pathname) {
    return withPath(nextUrl, lower);
  }

  const segments = lower.split("/").filter(Boolean);
  const firstSegment = segments[0] ?? "";
  const secondSegment = segments[1] ?? "";
  const preferredUf = req.cookies.get("nlcar_uf")?.value;

  // If user is on an invalid UF segment (e.g. /link, /link/crlv), try to recover
  // by redirecting to the last selected UF when possible.
  if (firstSegment && firstSegment !== "mg" && firstSegment !== "sp") {
    if (firstSegment === "admin" || firstSegment === "login" || firstSegment === "historico") {
      return NextResponse.next();
    }
    const uf = preferredUf === "mg" || preferredUf === "sp" ? preferredUf : null;

    if (uf) {
      // Direct hits to global pages under an invalid segment.
      if (secondSegment === "login" || secondSegment === "entrar") {
        return withPath(nextUrl, "/login");
      }
      if (secondSegment === "historico" || secondSegment === "hist") {
        return withPath(nextUrl, "/historico");
      }

      // Recover feature pages under the remembered UF.
      if (
        [
          "consulta",
          "consultar",
          "consulta-veicular",
          "debitos",
          "débitos",
          "ver-debitos",
          "debitos-veiculo",
          "crlv",
          "crlv-digital",
          "emitir",
          "emissao",
          "emissão",
        ].includes(secondSegment)
      ) {
        if (["consulta", "consultar", "consulta-veicular"].includes(secondSegment)) {
          return withPath(nextUrl, `/${uf}/consulta`);
        }
        if (
          ["debitos", "débitos", "ver-debitos", "debitos-veiculo"].includes(
            secondSegment,
          )
        ) {
          return withPath(nextUrl, `/${uf}/debitos`);
        }
        if (
          ["crlv", "crlv-digital", "emitir", "emissao", "emissão"].includes(
            secondSegment,
          )
        ) {
          return withPath(nextUrl, `/${uf}/crlv`);
        }
      }

      // If we can't infer a feature, go to the UF hub.
      return withPath(nextUrl, `/${uf}`);
    }

    // No preference yet → send to state selector.
    return withPath(nextUrl, "/");
  }

  // Aliases (people may type these in PT-BR)
  const aliases: Array<{ from: RegExp; to: (m: RegExpMatchArray) => string }> = [
    // Without UF (send to state selector)
    { from: /^\/(consulta|consultar|consulta-veicular)\/?$/, to: () => "/" },
    { from: /^\/(debitos|débitos|ver-debitos|debitos-veiculo)\/?$/, to: () => "/" },
    { from: /^\/(crlv|crlv-digital|emitir|emissao|emissão)\/?$/, to: () => "/" },

    // UF scoped
    {
      from: /^\/(mg|sp)\/(consultar|consulta-veicular)\/?$/,
      to: (m) => `/${m[1]}/consulta`,
    },
    {
      from: /^\/(mg|sp)\/(ver-debitos|debitos-veiculo|débitos)\/?$/,
      to: (m) => `/${m[1]}/debitos`,
    },
    {
      from: /^\/(mg|sp)\/(emitir|emissao|emissão|crlv-digital)\/?$/,
      to: (m) => `/${m[1]}/crlv`,
    },

    // UF-prefixed variants for global pages
    { from: /^\/(mg|sp)\/(login|entrar)\/?$/, to: () => "/login" },
    { from: /^\/(mg|sp)\/(historico|hist)\/?$/, to: () => "/historico" },

    // Global
    { from: /^\/(logi|entrar)\/?$/, to: () => "/login" },
    { from: /^\/(historico|hist)\/?$/, to: () => "/historico" },
  ];

  for (const a of aliases) {
    const match = pathname.match(a.from);
    if (match) {
      return withPath(nextUrl, a.to(match));
    }
  }

  // Remember the last UF the user visited to improve recovery from invalid URLs.
  if (firstSegment === "mg" || firstSegment === "sp") {
    const res = NextResponse.next();
    res.cookies.set("nlcar_uf", firstSegment, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/:path*",
};
