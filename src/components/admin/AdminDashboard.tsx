"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Download,
  Edit3,
  LogOut,
  MessageCircle,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  calculateCommissionForStatus,
  formatBrlFromCents,
  parseReaisToCents,
} from "@/lib/commission";
import { formatDateBr } from "@/lib/dates";

interface LeadItem {
  id: string;
  name: string;
  whatsapp: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  packageType: "APENAS_DRINKS" | "DRINKS_E_EQUIPE";
  notes: string | null;
  status: "NOVO" | "EM_NEGOCIACAO" | "FECHADO" | "CANCELADO";
  estimatedValueCents: number | null;
  closedValueCents: number | null;
  commissionCents: number;
  commissionStatus: "PENDENTE" | "PAGO";
  internalNotes: string | null;
  isPossibleDuplicate: boolean;
  createdAt: string;
}

interface Summary {
  totalLeads: number;
  inNegotiationCount: number;
  closedCount: number;
  totalClosedCents: number;
  totalCommissionPendingCents: number;
  totalCommissionPaidCents: number;
}

const STATUS_BADGE: Record<LeadItem["status"], string> = {
  NOVO: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  EM_NEGOCIACAO: "bg-[#F5B731]/15 text-[#F5B731] border-[#F5B731]/30",
  FECHADO: "bg-[#84CC16]/15 text-[#84CC16] border-[#84CC16]/30",
  CANCELADO: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const STATUS_LABEL: Record<LeadItem["status"], string> = {
  NOVO: "Novo",
  EM_NEGOCIACAO: "Em Negociação",
  FECHADO: "Fechado",
  CANCELADO: "Cancelado",
};

function buildClientWhatsappUrl(whatsapp: string): string {
  const digits = whatsapp.replace(/\D/g, "");
  const full =
    digits.startsWith("55") && (digits.length === 12 || digits.length === 13)
      ? digits
      : `55${digits}`;
  return `https://wa.me/${full}`;
}

export function AdminDashboard() {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [summary, setSummary] = useState<Summary>({
    totalLeads: 0,
    inNegotiationCount: 0,
    closedCount: 0,
    totalClosedCents: 0,
    totalCommissionPendingCents: 0,
    totalCommissionPaidCents: 0,
  });
  const [filteredSummary, setFilteredSummary] = useState<Summary | null>(null);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado do modal de edição
  const [editingLead, setEditingLead] = useState<LeadItem | null>(null);
  const [editStatus, setEditStatus] = useState<LeadItem["status"]>("NOVO");
  const [editClosedReais, setEditClosedReais] = useState("");
  const [editCommissionStatus, setEditCommissionStatus] =
    useState<LeadItem["commissionStatus"]>("PENDENTE");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    return params.toString();
  }, [statusFilter, search, fromDate, toDate]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildQueryString();
      const res = await fetch(`/api/admin/leads${qs ? `?${qs}` : ""}`);
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      setLeads(data.leads ?? []);
      if (data.summary) setSummary(data.summary);
      if (data.filteredSummary) setFilteredSummary(data.filteredSummary);
    } catch {
      setError("Não foi possível carregar os leads.");
    } finally {
      setLoading(false);
    }
  }, [buildQueryString, router]);

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    if (!editingLead) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setEditingLead(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingLead]);

  function openEditModal(lead: LeadItem) {
    setEditingLead(lead);
    setEditStatus(lead.status);
    const defaultCents =
      lead.closedValueCents ??
      (lead.packageType === "APENAS_DRINKS" ? 84900 : null);
    setEditClosedReais(
      defaultCents !== null ? (defaultCents / 100).toFixed(2).replace(".", ",") : ""
    );
    setEditCommissionStatus(lead.commissionStatus);
    setEditNotes(lead.internalNotes ?? "");
    setSaveError(null);
  }

  async function handleDeleteLead(lead: LeadItem) {
    const confirmed = window.confirm(
      `Excluir o lead de "${lead.name}" (${formatDateBr(lead.eventDate)})? Essa ação não pode ser desfeita.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Não foi possível excluir o lead.");
        return;
      }
      await fetchLeads();
    } catch {
      setError("Erro de conexão ao excluir o lead.");
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingLead || saving) return;

    const closedValueCents = parseReaisToCents(editClosedReais);
    if (editStatus === "FECHADO" && (!closedValueCents || closedValueCents <= 0)) {
      setSaveError("Informe o valor fechado maior que zero para calcular os 5%.");
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const res = await fetch(`/api/admin/leads/${editingLead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          closedValueCents,
          commissionStatus: editCommissionStatus,
          internalNotes: editNotes.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setSaveError(data.error || "Erro ao salvar alterações.");
        return;
      }

      setEditingLead(null);
      await fetchLeads();
    } catch {
      setSaveError("Erro de conexão ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const previewCents = calculateCommissionForStatus(
    editStatus,
    parseReaisToCents(editClosedReais)
  );

  const hasActiveFilters =
    statusFilter !== "ALL" ||
    search.trim().length > 0 ||
    fromDate.length > 0 ||
    toDate.length > 0;
  const displayedSummary =
    hasActiveFilters && filteredSummary ? filteredSummary : summary;

  const exportUrl = `/api/admin/leads/export${
    buildQueryString() ? `?${buildQueryString()}` : ""
  }`;

  return (
    <div className="min-h-screen bg-[#0A0A0D] text-slate-100">
      <header className="border-b border-white/10 bg-[#121218]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-xl font-extrabold text-white">
              Painel de Leads & Comissões (5%)
            </h1>
            <p className="text-xs text-slate-400">
              Drink dos Sonhos • Controle de clientes originados pelo site
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5"
            >
              Ver Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Cards Resumo */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#14141C] p-5">
            <p className="text-xs font-medium text-slate-400">
              Total de Leads {hasActiveFilters && "(filtrado)"}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {displayedSummary.totalLeads}
            </p>
            <p className="mt-1 text-xs text-[#F5B731]">
              {displayedSummary.inNegotiationCount} em negociação
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#14141C] p-5">
            <p className="text-xs font-medium text-slate-400">
              Negócios Fechados {hasActiveFilters && "(filtrado)"}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {displayedSummary.closedCount}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Volume: {formatBrlFromCents(displayedSummary.totalClosedCents)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FF2E93]/40 bg-[#FF2E93]/10 p-5">
            <p className="text-xs font-semibold text-[#FF2E93]">
              Comissão 5% Pendente {hasActiveFilters && "(filtrado)"}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {formatBrlFromCents(displayedSummary.totalCommissionPendingCents)}
            </p>
            <p className="mt-1 text-xs text-slate-300">A receber da equipe</p>
          </div>

          <div className="rounded-2xl border border-[#84CC16]/40 bg-[#84CC16]/10 p-5">
            <p className="text-xs font-semibold text-[#84CC16]">
              Comissão 5% Paga {hasActiveFilters && "(filtrado)"}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {formatBrlFromCents(displayedSummary.totalCommissionPaidCents)}
            </p>
            <p className="mt-1 text-xs text-slate-300">Já acertada</p>
          </div>
        </section>

        {/* Filtros e Ações */}
        <section className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-white/10 bg-[#14141C] p-4">
          <div className="flex flex-wrap items-end gap-3 flex-1">
            <div className="min-w-[200px] flex-1">
              <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">
                Buscar
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nome, WhatsApp ou bairro..."
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#FF2E93] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
              >
                <option value="ALL">Todos</option>
                <option value="NOVO">Novo</option>
                <option value="EM_NEGOCIACAO">Em Negociação</option>
                <option value="FECHADO">Fechado</option>
                <option value="CANCELADO">Cancelado</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">
                De
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">
                Até
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchLeads()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Atualizar
            </button>
            <a
              href={exportUrl}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B731] px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </a>
          </div>
        </section>

        {/* Tabela de Leads */}
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#14141C]">
          {error ? (
            <div className="p-8 text-center text-sm text-rose-300">{error}</div>
          ) : loading ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Carregando leads...
            </div>
          ) : leads.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              Nenhum lead encontrado com os filtros atuais.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-[#1A1A24] text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Cliente</th>
                    <th className="px-4 py-3">Evento</th>
                    <th className="px-4 py-3">Pacote</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Valor Fechado</th>
                    <th className="px-4 py-3">Comissão (5%)</th>
                    <th className="px-4 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-white">
                          {lead.name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {lead.whatsapp} • Reg: {formatDateBr(lead.createdAt)}
                        </div>
                        {lead.isPossibleDuplicate && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            <AlertTriangle className="h-3 w-3" />
                            Possível duplicado
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-slate-200">
                          {lead.eventType} ({lead.guestCount} conv.)
                        </div>
                        <div className="text-xs text-slate-400">
                          {formatDateBr(lead.eventDate)} • {lead.location}
                        </div>
                        {lead.notes && (
                          <p
                            title={lead.notes}
                            className="mt-1 max-w-xs truncate text-xs italic text-slate-400"
                          >
                            Obs: {lead.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {lead.packageType === "APENAS_DRINKS" ? (
                          <span className="font-semibold text-[#F5B731]">
                            Apenas Drinks (R$ 849)
                          </span>
                        ) : (
                          <span className="text-slate-300">
                            Drinks + Equipe
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[lead.status]}`}
                        >
                          {STATUS_LABEL[lead.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-200">
                        {lead.closedValueCents !== null
                          ? formatBrlFromCents(lead.closedValueCents)
                          : "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-[#84CC16]">
                          {formatBrlFromCents(lead.commissionCents)}
                        </div>
                        {lead.status === "FECHADO" && (
                          <span className="text-[11px] text-slate-400">
                            {lead.commissionStatus === "PAGO"
                              ? "Pago"
                              : "Pendente"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <a
                            href={buildClientWhatsappUrl(lead.whatsapp)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Conversar no WhatsApp"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#25D366]/30 bg-[#25D366]/10 px-2.5 py-1.5 text-xs font-semibold text-[#25D366] hover:bg-[#25D366]/20"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span className="sr-only sm:not-sr-only">WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => openEditModal(lead)}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteLead(lead)}
                            title="Excluir lead"
                            className="inline-flex items-center rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="sr-only">Excluir</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Modal de Edição */}
      {editingLead && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingLead(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#14141C] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  Atualizar Lead — {editingLead.name}
                </h2>
                <p className="text-xs text-slate-400">
                  {editingLead.eventType} em {formatDateBr(editingLead.eventDate)} •{" "}
                  {editingLead.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingLead(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {editingLead.notes && (
              <div className="mb-4 rounded-xl border border-white/10 bg-[#0A0A0D] px-3.5 py-2.5 text-xs text-slate-300">
                <span className="font-semibold text-slate-200">
                  Observação do cliente:
                </span>{" "}
                {editingLead.notes}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Status da Negociação
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as LeadItem["status"])
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2.5 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
                  >
                    <option value="NOVO">Novo</option>
                    <option value="EM_NEGOCIACAO">Em Negociação</option>
                    <option value="FECHADO">Fechado</option>
                    <option value="CANCELADO">Cancelado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Valor Final Fechado (R$)
                  </label>
                  <input
                    type="text"
                    value={editClosedReais}
                    onChange={(e) => setEditClosedReais(e.target.value)}
                    placeholder="849,00"
                    className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2.5 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#84CC16]/30 bg-[#84CC16]/10 px-4 py-3">
                <span className="text-xs font-semibold text-slate-200">
                  Comissão calculada (5%):
                </span>
                <span className="text-base font-extrabold text-[#84CC16]">
                  {formatBrlFromCents(previewCents)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Pagamento da Comissão
                </label>
                <select
                  value={editCommissionStatus}
                  onChange={(e) =>
                    setEditCommissionStatus(
                      e.target.value as LeadItem["commissionStatus"]
                    )
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2.5 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
                >
                  <option value="PENDENTE">Pendente</option>
                  <option value="PAGO">Pago</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Notas internas
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Ex: Confirmado com Fernanda pacote com 1 garçom..."
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2.5 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
                />
              </div>

              {saveError && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {saveError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#FF2E93] px-5 py-2.5 text-xs font-extrabold text-white hover:brightness-110 disabled:opacity-60"
                >
                  {saving ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
