export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 text-sm text-zinc-600">
        <p className="font-semibold text-zinc-900">Transparência</p>
        <p className="mt-2">
          Este é um front-end demonstrativo (não é órgão oficial). As consultas,
          valores e emissão de documentos podem ser simulados. Para uso real,
          é necessária integração com serviços oficiais.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <div className="rounded-2xl bg-zinc-50 p-4">
            <p className="text-xs font-extrabold tracking-wide text-zinc-800">
              Cadastro opcional
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Você pode consultar sem login. O login serve para salvar histórico.
            </p>
          </div>
          <div className="rounded-2xl bg-blue-50 p-4">
            <p className="text-xs font-extrabold tracking-wide text-blue-900">
              Privacidade
            </p>
            <p className="mt-1 text-sm text-blue-900/80">
              O histórico é armazenado no dispositivo (demo) e pode ser limpo a qualquer momento.
            </p>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-4">
            <p className="text-xs font-extrabold tracking-wide text-emerald-900">
              Comprovantes
            </p>
            <p className="mt-1 text-sm text-emerald-900/80">
              PDFs e QR Code gerados para visualização e impressão.
            </p>
          </div>
        </div>
        <p className="mt-4">Termos de uso e transparência — NL Car.</p>
      </div>
    </footer>
  );
}
