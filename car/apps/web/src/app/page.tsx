"use client";

import Link from "next/link";
import { MapBadge } from "@/components/MapBadge";
import { Card } from "@/components/ui/Card";
import { AnimatedPage, FadeInSection, ScaleIn, SlideInLeft, SlideInRight } from "@/components/AnimatedPage";
import { CircularBadge } from "@/components/CircularBadge";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Shield, Smartphone, Star, TrendingUp, Clock, CheckCircle, Lock, FileText, Award, ArrowRight, ChevronDown, User, MessageCircle, BarChart3, Target, MapPin, Sparkles, Check, X } from "lucide-react";
import { useState, useEffect } from "react";

export default function Home() {
  const [consultasHoje, setConsultasHoje] = useState(1247);
  const [showCTA, setShowCTA] = useState(false);
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  // Live counter
  useEffect(() => {
    const interval = setInterval(() => {
      setConsultasHoje(prev => prev + Math.floor(Math.random() * 3));
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Floating CTA on scroll
  useEffect(() => {
    const handleScroll = () => {
      setShowCTA(window.scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const faqs = [
    {
      q: "Como funciona a consulta veicular?",
      a: "Digite a placa do veículo, escolha o estado e receba instantaneamente todas as informações: débitos, multas, IPVA, licenciamento e muito mais.",
    },
    {
      q: "Preciso criar uma conta para consultar?",
      a: "Não! Nossa plataforma permite consultas sem cadastro. Criar conta é opcional e serve apenas para salvar seu histórico localmente.",
    },
    {
      q: "Os dados são reais ou simulados?",
      a: "Esta é uma versão demonstrativa com dados simulados para fins de exemplo. Em produção, conectaríamos às APIs oficiais dos Detrans.",
    },
    {
      q: "Posso baixar os documentos em PDF?",
      a: "Sim! Você pode gerar e baixar PDFs do CRLV digital, comprovantes de pagamento e relatórios de consulta.",
    },
    {
      q: "É seguro usar esta plataforma?",
      a: "Totalmente! Utilizamos criptografia de ponta a ponta, não armazenamos dados sensíveis e seguimos as melhores práticas de segurança.",
    },
  ];

  return (
    <AnimatedPage>
      <div className="mx-auto w-full max-w-7xl px-4 py-12 md:py-20">
        {/* Hero Section - Estilo gringo moderno */}
        <FadeInSection>
          <div className="mb-20 relative">
            {/* Layout em grid com card lateral */}
            <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
              {/* Coluna principal */}
              <div className="text-center lg:text-left">
                {/* Badge superior com destaque */}
                <motion.div
                  className="inline-flex items-center gap-2 mb-6 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                  <span className="text-sm font-bold text-white">
                    🔥 +{consultasHoje.toLocaleString()} consultas hoje
                  </span>
                </motion.div>

                {/* Título gigante com mais destaque */}
                <motion.h1 
                  className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight text-zinc-900 mb-6 leading-[1.1]"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Consulta veicular{" "}
                  <span className="relative inline-block">
                    <span className="relative z-10 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 bg-clip-text text-transparent animate-gradient">
                      simplificada
                    </span>
                    <motion.div
                      className="absolute -inset-2 bg-blue-100/50 rounded-2xl -z-10 blur-lg"
                      animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                  </span>
                  <br />
                  <span className="relative inline-flex items-center gap-3">
                    <span className="text-zinc-900">e</span>
                    <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-yellow-400 text-zinc-900 text-2xl md:text-4xl font-black">
                      <Zap className="w-6 h-6 md:w-8 md:h-8" />
                      rápida
                    </span>
                  </span>
                </motion.h1>

                <motion.p 
                  className="mt-6 text-lg md:text-xl text-zinc-600 max-w-2xl lg:mx-0 font-medium leading-relaxed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  Plataforma <span className="font-bold text-zinc-900 relative">
                    <span className="relative z-10">100% online</span>
                    <span className="absolute bottom-0 left-0 right-0 h-2 bg-cyan-200/60 -z-10" />
                  </span> para consultar débitos, emitir CRLV digital e gerenciar documentos veiculares. 
                  <span className="font-bold text-blue-600">Rápido, seguro e sem burocracia.</span>
                </motion.p>

                {/* Trust badges em linha */}
                <motion.div
                  className="mt-8 flex flex-wrap gap-3 lg:justify-start justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-bold text-blue-700">Dados protegidos</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-bold text-emerald-700">Sem cadastro</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 border border-violet-200">
                    <Star className="w-4 h-4 text-violet-600 fill-violet-600" />
                    <span className="text-sm font-bold text-violet-700">4.9/5.0 avaliação</span>
                  </div>
                </motion.div>
              </div>

              {/* Card lateral informativo - Estilo Gringo */}
              <motion.div
                className="hidden lg:block"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="sticky top-24 space-y-4">
                  {/* Card de confiança */}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 p-6 shadow-xl">
                    <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
                        <Shield className="w-7 h-7 text-white" strokeWidth={2.5} />
                      </div>
                      <h3 className="text-lg font-black text-white mb-2">100% Seguro</h3>
                      <p className="text-sm text-blue-50 leading-relaxed">
                        Seus dados são protegidos com criptografia de nível bancário
                      </p>
                    </div>
                  </div>

                  {/* Card de velocidade */}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 shadow-xl">
                    <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/10" />
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
                        <Zap className="w-7 h-7 text-white" strokeWidth={2.5} />
                      </div>
                      <h3 className="text-lg font-black text-white mb-2">Resultado Instantâneo</h3>
                      <p className="text-sm text-emerald-50 leading-relaxed">
                        Receba todas as informações em menos de 2 segundos
                      </p>
                    </div>
                  </div>

                  {/* Card de praticidade */}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 p-6 shadow-xl">
                    <div className="absolute -left-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4">
                        <Smartphone className="w-7 h-7 text-white" strokeWidth={2.5} />
                      </div>
                      <h3 className="text-lg font-black text-white mb-2">Mobile First</h3>
                      <p className="text-sm text-violet-50 leading-relaxed">
                        Acesse de qualquer dispositivo, a qualquer hora
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Card de Consulta Rápida - Destaque com círculo */}
            <motion.div
              className="mt-16 max-w-3xl mx-auto relative"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              {/* Círculo decorativo amarelo - Estilo Gringo */}
              <motion.div
                className="absolute -left-20 -top-20 w-64 h-64 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 opacity-20 blur-3xl"
                animate={{ scale: [1, 1.1, 1], rotate: [0, 90, 0] }}
                transition={{ duration: 8, repeat: Infinity }}
              />
              
              <div className="relative">
                {/* Glow effect mais intenso */}
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 rounded-3xl blur-2xl opacity-40 animate-gradient" />
                
                {/* Card principal */}
                <div className="relative glass rounded-3xl border border-zinc-200/50 shadow-2xl p-8 md:p-10">
                  {/* Badge superior mais chamativo */}
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-10">
                    <motion.div 
                      className="px-6 py-3 rounded-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 text-zinc-900 text-sm font-black shadow-2xl flex items-center gap-2 border-4 border-white"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Zap className="w-5 h-5" fill="currentColor" />
                      Consulta Instantânea ⚡
                    </motion.div>
                  </div>

                  <div className="mt-4">
                    <h3 className="text-2xl md:text-3xl font-black text-zinc-900 mb-3 text-center">
                      Digite a placa do veículo
                    </h3>
                    <p className="text-center text-zinc-600 mb-8">
                      Consulte débitos, multas e emita o CRLV digital em segundos
                    </p>

                    {/* Input de placa estilizado */}
                    <div className="space-y-4">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="ABC-1D23"
                          maxLength={8}
                          className="w-full px-6 py-5 text-center text-2xl md:text-3xl font-black tracking-wider uppercase rounded-2xl border-2 border-zinc-200 bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all duration-300 placeholder:text-zinc-300"
                          style={{ letterSpacing: '0.15em' }}
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                          <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-zinc-400" />
                          </div>
                        </div>
                      </div>

                      {/* Seletor de Estado */}
                      <div className="grid grid-cols-2 gap-3">
                        <Link href="/mg" className="group">
                          <motion.button
                            className="w-full px-6 py-4 rounded-xl border-2 border-zinc-200 bg-white hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 flex items-center justify-center gap-3"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <MapPin className="w-5 h-5 text-blue-600" />
                            <div className="text-left">
                              <div className="text-sm font-bold text-zinc-900">Minas Gerais</div>
                              <div className="text-xs text-zinc-500">MG</div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-zinc-400 ml-auto group-hover:translate-x-1 transition-transform" />
                          </motion.button>
                        </Link>

                        <Link href="/sp" className="group">
                          <motion.button
                            className="w-full px-6 py-4 rounded-xl border-2 border-zinc-200 bg-white hover:border-cyan-500 hover:bg-cyan-50 transition-all duration-300 flex items-center justify-center gap-3"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <MapPin className="w-5 h-5 text-cyan-600" />
                            <div className="text-left">
                              <div className="text-sm font-bold text-zinc-900">São Paulo</div>
                              <div className="text-xs text-zinc-500">SP</div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-zinc-400 ml-auto group-hover:translate-x-1 transition-transform" />
                          </motion.button>
                        </Link>
                      </div>

                      {/* Features rápidas */}
                      <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-zinc-200">
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                          <span>Sem cadastro</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <Zap className="w-4 h-4 text-blue-500" />
                          <span>Resultado em 2s</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <Shield className="w-4 h-4 text-violet-500" />
                          <span>100% seguro</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* CTA buttons estilo Linear - Secundários agora */}
            <motion.div 
              className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <motion.button
                className="px-6 py-3 bg-white border border-zinc-200 text-zinc-700 rounded-xl font-medium text-sm hover:border-zinc-300 hover:bg-zinc-50 transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Ver como funciona →
              </motion.button>
            </motion.div>

            {/* Stats minimalistas */}
            <motion.div
              className="mt-20 flex flex-wrap items-center justify-center gap-x-12 gap-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              {[
                { value: "< 2s", label: "Tempo médio" },
                { value: "99.9%", label: "Disponibilidade" },
                { value: "10k+", label: "Consultas/dia" },
              ].map((stat, i) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl font-black text-zinc-900">{stat.value}</div>
                  <div className="text-sm font-medium text-zinc-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </FadeInSection>

        {/* Seção de Confiança - Inspirado no Gringo */}
        <FadeInSection delay={0.2}>
          <div className="mb-32">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-cyan-600 to-blue-700 p-12 md:p-16 shadow-2xl">
              {/* Padrão decorativo */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white blur-3xl" />
                <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-cyan-300 blur-3xl" />
              </div>

              <div className="relative z-10">
                <div className="text-center mb-12">
                  <motion.div
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 mb-6"
                    whileHover={{ scale: 1.05 }}
                  >
                    <Award className="w-5 h-5 text-yellow-300" />
                    <span className="text-sm font-bold text-white">Por que nos escolher?</span>
                  </motion.div>
                  <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
                    Números que inspiram confiança
                  </h2>
                  <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                    Milhares de motoristas já confiam na nossa plataforma
                  </p>
                </div>

                {/* Grid de stats destacados */}
                <div className="grid md:grid-cols-4 gap-6">
                  {[
                    { 
                      number: "50k+", 
                      label: "Consultas realizadas",
                      icon: TrendingUp,
                      color: "from-yellow-400 to-yellow-500"
                    },
                    { 
                      number: "2s", 
                      label: "Tempo médio",
                      icon: Zap,
                      color: "from-emerald-400 to-emerald-500"
                    },
                    { 
                      number: "24/7", 
                      label: "Disponível sempre",
                      icon: Clock,
                      color: "from-violet-400 to-violet-500"
                    },
                    { 
                      number: "100%", 
                      label: "Dados protegidos",
                      icon: Shield,
                      color: "from-pink-400 to-pink-500"
                    },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      className="relative group"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      whileHover={{ y: -5 }}
                    >
                      <div className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6 hover:bg-white/20 transition-all duration-300">
                        {/* Ícone decorativo */}
                        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                          <stat.icon className="w-7 h-7 text-white" strokeWidth={2.5} />
                        </div>
                        
                        {/* Número destacado */}
                        <motion.div 
                          className="text-4xl font-black text-white mb-2"
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                        >
                          {stat.number}
                        </motion.div>
                        
                        <p className="text-sm font-semibold text-blue-100">{stat.label}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Selo de confiança */}
                <motion.div
                  className="mt-12 flex flex-wrap items-center justify-center gap-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                >
                  <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30">
                    <div className="flex -space-x-2">
                      {["A", "B", "C", "D"].map((letter, i) => (
                        <div
                          key={letter}
                          className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                          style={{ zIndex: 4 - i }}
                        >
                          {letter}
                        </div>
                      ))}
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                        ))}
                      </div>
                      <p className="text-sm font-bold text-white">+10 mil usuários satisfeitos</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </FadeInSection>

        {/* Features em Bento Grid - Estilo Vercel */}
        <FadeInSection delay={0.2}>
          <div className="mb-32">
            <div className="grid md:grid-cols-3 gap-4">
              {/* Card grande destaque */}
              <motion.div
                className="md:col-span-2 md:row-span-2 glass rounded-3xl p-8 md:p-12 border border-zinc-200/50 shadow-xl relative overflow-hidden group"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
                    <Zap className="w-7 h-7 text-white" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black text-zinc-900 mb-4">
                    Resultados instantâneos
                  </h3>
                  <p className="text-lg text-zinc-600 leading-relaxed max-w-lg">
                    Consulte qualquer veículo em menos de 2 segundos. Nossa tecnologia otimizada garante velocidade máxima sem comprometer a precisão dos dados.
                  </p>
                  <div className="mt-8 flex items-center gap-3">
                    <div className="flex -space-x-3">
                      {["CS", "ML", "JR"].map((initial, i) => (
                        <div
                          key={initial}
                          className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center text-white text-xs font-bold border-2 border-white shadow-md"
                          style={{ zIndex: 3 - i }}
                        >
                          {initial}
                        </div>
                      ))}
                    </div>
                    <span className="text-sm text-zinc-500 font-medium">
                      +10mil usuários ativos
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Cards menores */}
              <motion.div
                className="glass rounded-3xl p-6 border border-zinc-200/50 shadow-lg hover:shadow-xl transition-all duration-300"
                whileHover={{ y: -4 }}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-4 shadow-md">
                  <Shield className="w-6 h-6 text-white" strokeWidth={2.5} />
                </div>
                <h4 className="text-xl font-bold text-zinc-900 mb-2">100% Seguro</h4>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Criptografia de ponta e proteção total dos seus dados
                </p>
              </motion.div>

              <motion.div
                className="glass rounded-3xl p-6 border border-zinc-200/50 shadow-lg hover:shadow-xl transition-all duration-300"
                whileHover={{ y: -4 }}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mb-4 shadow-md">
                  <FileText className="w-6 h-6 text-white" strokeWidth={2.5} />
                </div>
                <h4 className="text-xl font-bold text-zinc-900 mb-2">CRLV Digital</h4>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Emita documentos com QR Code validado
                </p>
              </motion.div>

              <motion.div
                className="md:col-span-2 glass rounded-3xl p-8 border border-zinc-200/50 shadow-lg hover:shadow-xl transition-all duration-300"
                whileHover={{ y: -4 }}
              >
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-md">
                    <CheckCircle className="w-6 h-6 text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-zinc-900 mb-3">Sem cadastro necessário</h4>
                    <p className="text-base text-zinc-600 leading-relaxed">
                      Comece a consultar imediatamente, sem criar conta. Acesso instantâneo a todas as funcionalidades.
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="glass rounded-3xl p-6 border border-zinc-200/50 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center"
                whileHover={{ y: -4 }}
              >
                <div className="text-center">
                  <div className="text-4xl font-black text-zinc-900 mb-2">24/7</div>
                  <div className="text-sm font-medium text-zinc-600">Sempre disponível</div>
                </div>
              </motion.div>
            </div>
          </div>
        </FadeInSection>

        {/* Como Funciona - Estilo minimalista */}
        <div id="como-funciona" className="scroll-mt-20">
          <FadeInSection delay={0.3}>
            <div className="mb-32">
              <div className="text-center mb-16">
                <motion.div
                  className="inline-block mb-4 px-4 py-2 rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-700"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  Processo
                </motion.div>
                <h2 className="text-4xl md:text-5xl font-black text-zinc-900 mb-4">
                  Como funciona
                </h2>
                <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
                  Três passos simples para consultar qualquer veículo
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {[
                  {
                    step: "01",
                    Icon: Target,
                    title: "Escolha o estado",
                    desc: "Selecione entre MG ou SP e informe a placa do veículo",
                  },
                  {
                    step: "02",
                    Icon: BarChart3,
                    title: "Veja os dados",
                    desc: "Receba informações completas: débitos, multas e IPVA",
                  },
                  {
                    step: "03",
                    Icon: FileText,
                    title: "Baixe documentos",
                    desc: "Gere PDFs, QR Codes e CRLV digital",
                  },
                ].map((item, i) => (
                  <motion.div
                    key={item.step}
                    className="relative"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                  >
                    {i < 2 && (
                      <div className="hidden md:block absolute top-20 left-[60%] w-[80%] h-px bg-gradient-to-r from-zinc-300 to-transparent" />
                    )}
                    <div className="relative glass rounded-2xl p-8 border border-zinc-200/50 shadow-lg hover:shadow-xl transition-all duration-300 group">
                      <div className="absolute top-8 right-8 text-7xl font-black text-zinc-100 group-hover:text-zinc-200 transition-colors">
                        {item.step}
                      </div>
                      <div className="relative z-10">
                        <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center mb-4">
                          <item.Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                        </div>
                        <h3 className="text-xl font-bold text-zinc-900 mb-2">{item.title}</h3>
                        <p className="text-sm text-zinc-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </FadeInSection>
        </div>

        {/* Live Counter - Removido e Stats movidos para hero */}

        {/* Estados Cards - Redesenhados estilo gringo */}
        <FadeInSection delay={0.4}>
          <div className="mb-32">
            <div className="text-center mb-12">
              <motion.div
                className="inline-block mb-4 px-4 py-2 rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Disponível em
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-black text-zinc-900 mb-4">
                Escolha seu estado
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <Link href="/mg" className="group">
                <motion.div
                  className="relative glass rounded-3xl p-10 border border-zinc-200/50 shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden"
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-blue-500/5 group-hover:from-blue-500/5 group-hover:to-blue-500/10 transition-all duration-500" />
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                  
                  <div className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <MapPin className="w-8 h-8 text-white" strokeWidth={2.5} />
                    </div>
                    
                    <h3 className="text-4xl font-black text-zinc-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                      Minas Gerais
                    </h3>
                    <p className="text-lg text-zinc-600 mb-6">
                      Consulta completa de veículos registrados em MG
                    </p>
                    
                    <div className="flex items-center gap-2 text-zinc-900 font-bold group-hover:gap-4 transition-all duration-300">
                      <span>Consultar agora</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.div>
              </Link>

              <Link href="/sp" className="group">
                <motion.div
                  className="relative glass rounded-3xl p-10 border border-zinc-200/50 shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden"
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 to-cyan-500/5 group-hover:from-cyan-500/5 group-hover:to-cyan-500/10 transition-all duration-500" />
                  <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                  
                  <div className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <MapPin className="w-8 h-8 text-white" strokeWidth={2.5} />
                    </div>
                    
                    <h3 className="text-4xl font-black text-zinc-900 mb-3 group-hover:text-cyan-600 transition-colors duration-300">
                      São Paulo
                    </h3>
                    <p className="text-lg text-zinc-600 mb-6">
                      Consulta completa de veículos registrados em SP
                    </p>
                    
                    <div className="flex items-center gap-2 text-zinc-900 font-bold group-hover:gap-4 transition-all duration-300">
                      <span>Consultar agora</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.div>
              </Link>
            </div>
          </div>
        </FadeInSection>

        {/* Comparativo */}
        <FadeInSection delay={0.5}>
          <div className="mb-32">
            <div className="text-center mb-16">
              <motion.div
                className="inline-block mb-4 px-4 py-2 rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Comparação
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-black text-zinc-900 mb-4">
                Por que NL Car?
              </h2>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="glass rounded-3xl border border-zinc-200/50 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-zinc-200">
                        <th className="text-left p-6 text-sm font-bold text-zinc-500 uppercase tracking-wider">
                          Recurso
                        </th>
                        <th className="p-6 text-center">
                          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 text-white font-bold">
                            <Sparkles className="w-4 h-4" />
                            NL Car
                          </div>
                        </th>
                        <th className="p-6 text-center text-sm font-semibold text-zinc-500">
                          Outros
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { feature: "Sem cadastro", nl: true, others: false },
                        { feature: "Resultados em < 2s", nl: true, others: false },
                        { feature: "Interface moderna", nl: true, others: false },
                        { feature: "CRLV Digital com QR", nl: true, others: true },
                        { feature: "Mobile First", nl: true, others: false },
                        { feature: "PDFs ilimitados", nl: true, others: false },
                      ].map((row, i) => (
                        <motion.tr
                          key={row.feature}
                          className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/50 transition-colors"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 + i * 0.05 }}
                        >
                          <td className="p-6 text-zinc-900 font-medium">{row.feature}</td>
                          <td className="p-6 text-center">
                            {row.nl ? (
                              <div className="inline-flex w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 items-center justify-center shadow-md">
                                <Check className="w-5 h-5 text-white" strokeWidth={3} />
                              </div>
                            ) : (
                              <div className="inline-flex w-10 h-10 rounded-full bg-zinc-100 items-center justify-center">
                                <X className="w-5 h-5 text-zinc-400" strokeWidth={3} />
                              </div>
                            )}
                          </td>
                          <td className="p-6 text-center">
                            {row.others ? (
                              <div className="inline-flex w-10 h-10 rounded-full bg-zinc-300 items-center justify-center">
                                <Check className="w-5 h-5 text-zinc-600" strokeWidth={2} />
                              </div>
                            ) : (
                              <div className="inline-flex w-10 h-10 rounded-full bg-zinc-100 items-center justify-center">
                                <X className="w-5 h-5 text-zinc-400" strokeWidth={3} />
                              </div>
                            )}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </FadeInSection>

        {/* Preview do Resultado */}
        <FadeInSection delay={0.6}>
          <div className="mb-32">
            <div className="text-center mb-16">
              <motion.div
                className="inline-block mb-4 px-4 py-2 rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Demonstração
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-black text-zinc-900 mb-4">
                Veja como funciona
              </h2>
              <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
                Preview do resultado da sua consulta
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              <motion.div
                className="glass rounded-3xl border border-zinc-200/50 p-8 shadow-lg hover:shadow-xl transition-all duration-300"
                whileHover={{ y: -4 }}
              >
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-200">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-md">
                    <FileText className="w-7 h-7 text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-zinc-900">Dados do Veículo</h4>
                    <p className="text-sm text-zinc-500">Informações completas e atualizadas</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {[
                    { label: "Placa", value: "ABC-1D23" },
                    { label: "Marca/Modelo", value: "Honda Civic" },
                    { label: "Ano", value: "2023/2024" },
                    { label: "Débitos", value: "R$ 0,00", highlight: true },
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between items-center py-2">
                      <span className="text-sm font-medium text-zinc-600">{item.label}:</span>
                      <span className={`text-sm font-bold ${item.highlight ? 'text-emerald-600' : 'text-zinc-900'}`}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                className="glass rounded-3xl border border-zinc-200/50 p-8 shadow-lg hover:shadow-xl transition-all duration-300"
                whileHover={{ y: -4 }}
              >
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-200">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
                    <Award className="w-7 h-7 text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-zinc-900">CRLV Digital</h4>
                    <p className="text-sm text-zinc-500">Documento eletrônico validado</p>
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center py-4">
                  <div className="w-40 h-40 rounded-2xl bg-zinc-100 flex items-center justify-center border-2 border-dashed border-zinc-300 mb-4">
                    <div className="text-center">
                      <div className="w-20 h-20 mx-auto bg-zinc-900 rounded-lg mb-2"></div>
                      <p className="text-xs font-bold text-zinc-600">QR Code</p>
                    </div>
                  </div>
                  <p className="text-xs text-center text-zinc-500 max-w-xs">
                    Escaneie com seu celular para validar o documento oficialmente
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </FadeInSection>

        {/* Testimonials */}
        <FadeInSection delay={0.7}>
          <div className="mb-32">
            <div className="text-center mb-16">
              <motion.div
                className="inline-block mb-4 px-4 py-2 rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Avaliações
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-black text-zinc-900 mb-4">
                O que dizem os usuários
              </h2>
              <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
                Milhares de consultas realizadas com sucesso
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  name: "Carlos Silva",
                  role: "Proprietário de Frota",
                  avatar: "CS",
                  rating: 5,
                  comment: "Excelente plataforma! Consegui consultar toda minha frota em minutos. Interface limpa e muito rápida.",
                },
                {
                  name: "Marina Santos",
                  role: "Motorista de App",
                  avatar: "MS",
                  rating: 5,
                  comment: "Perfeito para quem trabalha com veículo. Sem burocracia e tudo muito transparente. Recomendo!",
                },
                {
                  name: "Roberto Lima",
                  role: "Comprador de Veículos",
                  avatar: "RL",
                  rating: 5,
                  comment: "Uso sempre antes de comprar um carro usado. Me salvou de várias furadas. Vale muito a pena!",
                },
              ].map((testimonial, i) => (
                <motion.div
                  key={testimonial.name}
                  className="glass rounded-3xl border border-zinc-200/50 p-8 shadow-lg hover:shadow-xl transition-all duration-300"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + i * 0.1 }}
                  whileHover={{ y: -5 }}
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center text-white font-bold text-lg shadow-md">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 text-lg">{testimonial.name}</h4>
                      <p className="text-sm text-zinc-500">{testimonial.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-base text-zinc-600 leading-relaxed">{testimonial.comment}</p>
                  <div className="mt-6 pt-6 border-t border-zinc-200">
                    <div className="flex items-center gap-2 text-sm text-zinc-500">
                      <CheckCircle className="w-4 h-4" />
                      <span>Avaliação verificada</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </FadeInSection>

        {/* FAQ */}
        <FadeInSection delay={0.8}>
          <div className="mb-32">
            <div className="text-center mb-16">
              <motion.div
                className="inline-block mb-4 px-4 py-2 rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                FAQ
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-black text-zinc-900 mb-4">
                Perguntas frequentes
              </h2>
              <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
                Tire suas dúvidas sobre nossa plataforma
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              {faqs.map((faq, i) => (
                <motion.div
                  key={i}
                  className="glass rounded-2xl border border-zinc-200/50 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + i * 0.05 }}
                >
                  <button
                    onClick={() => setOpenFAQ(openFAQ === i ? null : i)}
                    className="w-full flex items-center justify-between p-6 text-left hover:bg-zinc-50 transition-colors"
                  >
                    <span className="font-bold text-zinc-900 pr-4 text-lg">{faq.q}</span>
                    <motion.div
                      animate={{ rotate: openFAQ === i ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex-shrink-0"
                    >
                      <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center">
                        <ChevronDown className="w-5 h-5 text-white" />
                      </div>
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {openFAQ === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 pt-2 text-base text-zinc-600 leading-relaxed border-t border-zinc-200">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </FadeInSection>

        {/* Trust Section */}
        <FadeInSection delay={0.5}>
          <div className="mt-12 rounded-3xl border border-zinc-200/50 bg-white/80 backdrop-blur-sm p-8 md:p-10 shadow-xl">
            <div className="text-center mb-8">
              <motion.h3 
                className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                Por que escolher nossa plataforma?
              </motion.h3>
            </div>
            
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                { Icon: Lock, title: "Segurança Total", desc: "Seus dados protegidos com criptografia de ponta" },
                { Icon: Zap, title: "Super Rápido", desc: "Resultados em menos de 2 segundos" },
                { Icon: Award, title: "Interface Premium", desc: "Design moderno e intuitivo" },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  className="rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 p-6 text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + i * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                >
                  <div className="flex justify-center mb-3">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                      <item.Icon className="w-7 h-7 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                  <p className="text-sm font-extrabold text-zinc-900 mb-2">{item.title}</p>
                  <p className="text-xs text-zinc-600">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </FadeInSection>
      </div>

      {/* Floating CTA */}
      <AnimatePresence>
        {showCTA && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <Link href="/mg">
              <motion.button
                className="flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-extrabold shadow-2xl shadow-blue-600/50 border-2 border-white"
                whileHover={{ scale: 1.05, boxShadow: "0 25px 50px rgba(6, 182, 212, 0.6)" }}
                whileTap={{ scale: 0.95 }}
              >
                <Zap className="w-5 h-5" />
                Consultar Agora
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedPage>
  );
}
