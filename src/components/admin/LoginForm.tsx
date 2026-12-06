"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Senha inválida.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erro de conexão ao autenticar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#14141C] p-8 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="rounded-2xl bg-[#FF2E93]/15 p-3 text-[#FF2E93]">
          <Lock className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-white">
            Painel Drink dos Sonhos
          </h1>
          <p className="text-xs text-slate-400">
            Acesso restrito — Gestão de Leads e Comissões (5%)
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-password"
            className="block text-sm font-medium text-slate-200 mb-1.5"
          >
            Senha de acesso
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Digite a senha administrativa"
            className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#F5B731] px-5 py-3 text-sm font-extrabold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Entrando..." : "Entrar no Painel"}
        </button>
      </form>
    </div>
  );
}
