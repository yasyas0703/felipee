"use client";

import Link from "next/link";
import { use } from "react";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Uf } from "@/lib/types";
import { AnimatedPage, FadeInSection, ScaleIn } from "@/components/AnimatedPage";
import { motion } from "framer-motion";
import { Search, CreditCard, FileText, Zap, Shield, Package, Award, Target } from "lucide-react";

const UF_LABEL: Record<Uf, string> = {
  mg: "Minas Gerais",
  sp: "São Paulo",
};

export default function UfHome(props: {
  params: Promise<{ uf: string }>;
}) {
  const { uf } = use(props.params);
  if (uf !== "mg" && uf !== "sp") return notFound();

  return (
    <AnimatedPage>
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <FadeInSection>
          <div className="rounded-3xl border border-blue-200/50 bg-gradient-to-br from-white via-blue-50/30 to-cyan-50/30 backdrop-blur-sm p-8 md:p-10 shadow-xl shadow-blue-600/10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  <p className="text-xs font-extrabold tracking-wide text-blue-600">
                    {uf.toUpperCase()}
                  </p>
                </div>
                <h1 className="mt-2 text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  {UF_LABEL[uf]}
                </h1>
                <p className="mt-2 text-sm md:text-base text-zinc-700 font-medium">
                  Escolha uma funcionalidade e siga o fluxo passo a passo.
                </p>
              </div>

              <Link
                href="/"
                className="text-sm font-semibold text-blue-700 hover:text-cyan-700 transition-colors hover:underline"
              >
                ← Trocar estado
              </Link>
            </div>
          </div>
        </FadeInSection>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Consulta Veicular",
              desc: "Consulte os dados do veículo de forma rápida e segura",
              href: `/${uf}/consulta`,
              Icon: Search,
              gradient: "from-blue-500 to-blue-700",
              delay: 0.2,
            },
            {
              title: "Débitos + Pagamento",
              desc: "Veja débitos, confirme o veículo e finalize pagamento",
              href: `/${uf}/debitos`,
              Icon: CreditCard,
              gradient: "from-cyan-500 to-teal-600",
              delay: 0.3,
            },
            {
              title: "Emissão de CRLV Digital",
              desc: "Gere QR Code e emita o documento digital instantaneamente",
              href: `/${uf}/crlv`,
              Icon: FileText,
              gradient: "from-emerald-500 to-emerald-700",
              delay: 0.4,
            },
          ].map((item) => (
            <ScaleIn key={item.title} delay={item.delay}>
              <Link href={item.href} className="block h-full group">
                <Card className={`h-full bg-gradient-to-br ${item.gradient} border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden relative`}>
                  <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                  
                  <div className="relative z-10">
                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 border border-white/30">
                      <item.Icon className="w-7 h-7 text-white" strokeWidth={2.5} />
                    </div>
                    
                    <h2 className="text-xl font-extrabold text-white drop-shadow-lg">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-sm text-white/90 font-medium">
                      {item.desc}
                    </p>
                    
                    <motion.div 
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-5 py-2.5 text-sm font-bold text-white border border-white/30"
                      whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.3)" }}
                    >
                      Acessar
                      <motion.span
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        →
                      </motion.span>
                    </motion.div>
                  </div>
                </Card>
              </Link>
            </ScaleIn>
          ))}
        </div>

        <FadeInSection delay={0.5}>
          <div className="mt-8 rounded-3xl border border-zinc-200/50 bg-white/80 backdrop-blur-sm p-6 md:p-8 shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
              <p className="text-base md:text-lg font-extrabold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Transparência e confiança
              </p>
            </div>
            
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                {
                  Icon: Zap,
                  title: "Cadastro opcional",
                  desc: "Você usa tudo sem login. Com login, salva histórico no dispositivo.",
                },
                {
                  Icon: Shield,
                  title: "Dados em modo demo",
                  desc: "Consulta, valores e emissão são simulados neste front.",
                },
                {
                  Icon: Package,
                  title: "Arquivos gerados",
                  desc: "PDFs e QR Code disponíveis para visualização e impressão.",
                },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  className="rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 p-5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  whileHover={{ scale: 1.03, y: -3 }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center flex-shrink-0">
                      <item.Icon className="w-5 h-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold tracking-wide text-blue-700 uppercase">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-zinc-600 font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </FadeInSection>

        <FadeInSection delay={0.6}>
          <motion.div 
            className="mt-6 rounded-3xl border border-blue-200/50 bg-gradient-to-r from-blue-50 via-cyan-50 to-teal-50 p-6"
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-blue-600" />
              <p className="text-sm font-bold text-blue-700">
                Placas de demonstração que sempre funcionam:
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["ABC1D23", "DEF2E34", "GHI3F45", "JKL4G56", "MNO5H67", "PQR6I78", "STU7J89", "VWX8K90", "YZA9L12", "BCD0M34"].map((plate, i) => (
                <motion.span
                  key={plate}
                  className="inline-block px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-blue-200 text-xs font-bold text-blue-700 shadow-sm"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.05 }}
                  whileHover={{ scale: 1.1, backgroundColor: "rgb(219 234 254)" }}
                >
                  {plate}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </FadeInSection>
      </div>
    </AnimatedPage>
  );
}
