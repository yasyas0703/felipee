"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { setAuth } from "@/lib/storage";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/hooks";
import { motion } from "framer-motion";
import { Car, History, LogIn, User, LogOut, ArrowLeft } from "lucide-react";

export function Header() {
  const auth = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const accountLabel = useMemo(() => {
    if (!auth) return "Entrar";
    const first = auth.name.split(" ")[0] || auth.name;
    return first;
  }, [auth]);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-blue-100/50 shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3 group">
          <motion.div 
            className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30"
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.3 }}
          >
            <Car className="w-5 h-5 text-white" strokeWidth={2.5} />
          </motion.div>
          <div className="flex flex-col">
            <motion.span 
              className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent"
              whileHover={{ scale: 1.05 }}
            >
              NL Car
            </motion.span>
            <span className="hidden text-[10px] font-semibold text-zinc-500 sm:inline -mt-1">
              Consulta Veicular Premium
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          {pathname !== "/" ? (
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                onClick={() => {
                  if (typeof window !== "undefined" && window.history.length > 1) {
                    router.back();
                    return;
                  }

                  const match = pathname.match(/^\/(mg|sp)(\/|$)/);
                  if (match) {
                    router.push(`/${match[1]}`);
                    return;
                  }

                  router.push("/");
                }}
                type="button"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar
              </Button>
            </motion.div>
          ) : null}

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button as="link" href="/historico" variant="ghost" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              Histórico
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              as="link" 
              href="/login" 
              variant="secondary"
              className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white border-0 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:from-blue-600 hover:to-cyan-700 flex items-center gap-2"
            >
              {auth ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              {accountLabel}
            </Button>
          </motion.div>

          {auth ? (
            <motion.button
              className="hidden h-11 rounded-full px-4 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-100 sm:inline-flex sm:items-center gap-2"
              onClick={() => {
                setAuth(null);
              }}
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <LogOut className="w-4 h-4" />
              Sair
            </motion.button>
          ) : null}
        </nav>
      </div>
      <motion.div 
        className="h-1 w-full bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8 }}
      />
    </header>
  );
}
