"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="relative w-full max-w-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-10 h-44 w-44 rounded-full bg-[#FF2E93]/20 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-14 -right-10 h-44 w-44 rounded-full bg-[#F5B731]/15 blur-[90px]"
      />

      <div className="relative rounded-3xl border border-white/15 bg-[#14141C]/95 p-7 sm:p-8 shadow-2xl shadow-[#FF2E93]/10 backdrop-blur">
        <div className="flex items-center gap-3.5 mb-6">
          <img
            src="/images/logo-drink-dos-sonhos.svg"
            alt="Logo Drink dos Sonhos"
            className="h-12 w-12 rounded-full border border-[#FF2E93]/60 object-cover shrink-0"
          />
          <div>
            <h1 className="text-xl font-extrabold text-white">
              Painel Drink dos Sonhos
            </h1>
            <p className="text-xs text-slate-300">
              Acesso restrito — Gestão de Leads e Comissões (5%)
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-200 mb-1.5"
            >
              <Lock className="h-3.5 w-3.5 text-[#FF2E93]" />
              Senha de acesso
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha administrativa"
                className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] pl-4 pr-11 py-3 text-sm text-white placeholder:text-slate-400 focus:border-[#FF2E93] focus:outline-none focus:ring-1 focus:ring-[#FF2E93]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#F5B731] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#FF2E93]/25 transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? "Entrando..." : "Entrar no Painel"}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-white/10 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para o site público
          </Link>
        </div>
      </div>
    </div>
  );
}
