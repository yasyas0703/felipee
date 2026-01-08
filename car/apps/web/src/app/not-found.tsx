import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <Card className="bg-gradient-to-br from-white to-blue-50">
        <p className="text-xs font-extrabold tracking-wide text-blue-700">
          Página não encontrada
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900">
          Ops… esse endereço não existe
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600">
          Volte para a seleção de estado e continue a consulta por MG ou SP.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button as="link" href="/">
            Ir para início
          </Button>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold text-blue-700 hover:underline"
          >
            Trocar estado
          </Link>
        </div>
      </Card>
    </div>
  );
}
