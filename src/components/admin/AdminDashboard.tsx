"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  FilterX,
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
import type { LeadSortOption, PaginationMeta } from "@/lib/lead-filters";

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

interface FeedbackState {
  type: "success" | "error";
  message: string;
}

const STATUS_BADGE: Record<LeadItem["status"], string> = {
  NOVO: "bg-sky-500/15 text-sky-200 border-sky-400/40",
  EM_NEGOCIACAO: "bg-[#F5B731]/15 text-[#F5B731] border-[#F5B731]/40",
  FECHADO: "bg-[#84CC16]/15 text-[#A3E635] border-[#84CC16]/40",
  CANCELADO: "bg-rose-500/15 text-rose-200 border-rose-400/40",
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
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 1,
  });

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [commissionFilter, setCommissionFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState<LeadSortOption>("created_desc");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Estado do modal de edição
  const [editingLead, setEditingLead] = useState<LeadItem | null>(null);
  const [editStatus, setEditStatus] = useState<LeadItem["status"]>("NOVO");
  const [editClosedReais, setEditClosedReais] = useState("");
  const [editCommissionStatus, setEditCommissionStatus] =
    useState<LeadItem["commissionStatus"]>("PENDENTE");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const showFeedback = useCallback(
    (type: FeedbackState["type"], message: string) => {
      setFeedback({ type, message });
    },
    []
  );

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 4500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const buildFilterQueryString = useCallback(
    (includePage = false) => {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (commissionFilter !== "ALL")
        params.set("commissionStatus", commissionFilter);
      if (search.trim()) params.set("search", search.trim());
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      if (sort !== "created_desc") params.set("sort", sort);
      if (includePage && page > 1) params.set("page", String(page));
      return params.toString();
    },
    [statusFilter, commissionFilter, search, fromDate, toDate, sort, page]
  );

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildFilterQueryString(true);
      const res = await fetch(`/api/admin/leads${qs ? `?${qs}` : ""}`);
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      setLeads(data.leads ?? []);
      if (data.summary) setSummary(data.summary);
      if (data.filteredSummary) setFilteredSummary(data.filteredSummary);
      if (data.pagination) setPagination(data.pagination);
    } catch {
      setError("Não foi possível carregar os leads.");
    } finally {
      setLoading(false);
    }
  }, [buildFilterQueryString, router]);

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

  function handleClearFilters() {
    setStatusFilter("ALL");
    setCommissionFilter("ALL");
    setSearch("");
    setFromDate("");
    setToDate("");
    setSort("created_desc");
    setPage(1);
  }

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

      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setSaveError(data.error || "Erro ao salvar alterações.");
        return;
      }

      const leadName = editingLead.name;
      setEditingLead(null);
      showFeedback("success", `Lead de ${leadName} atualizado com sucesso.`);
      await fetchLeads();
    } catch {
      setSaveError("Erro de conexão ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleCommission(lead: LeadItem) {
    if (lead.status !== "FECHADO" || togglingId) return;
    const nextStatus: LeadItem["commissionStatus"] =
      lead.commissionStatus === "PAGO" ? "PENDENTE" : "PAGO";

    setTogglingId(lead.id);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commissionStatus: nextStatus }),
      });

      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.ok) {
        showFeedback("error", data.error || "Erro ao atualizar pagamento.");
        return;
      }

      showFeedback(
        "success",
        `Comissão de ${lead.name} marcada como ${nextStatus === "PAGO" ? "Paga" : "Pendente"}.`
      );
      await fetchLeads();
    } catch {
      showFeedback("error", "Erro de conexão ao atualizar comissão.");
    } finally {
      setTogglingId(null);
    }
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
        showFeedback("error", data.error || "Não foi possível excluir o lead.");
        return;
      }
      showFeedback("success", `Lead de ${lead.name} excluído.`);
      await fetchLeads();
    } catch {
      showFeedback("error", "Erro de conexão ao excluir o lead.");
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
    commissionFilter !== "ALL" ||
    search.trim().length > 0 ||
    fromDate.length > 0 ||
    toDate.length > 0;
  const displayedSummary =
    hasActiveFilters && filteredSummary ? filteredSummary : summary;

  const exportQs = buildFilterQueryString(false);
  const exportUrl = `/api/admin/leads/export${exportQs ? `?${exportQs}` : ""}`;

  return (
    <div className="min-h-screen bg-[#0A0A0D] text-slate-100">
      <header className="border-b border-white/10 bg-[#121218]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-drink-dos-sonhos.svg"
              alt="Logo Drink dos Sonhos"
              className="h-10 w-10 rounded-full border border-[#FF2E93]/60 object-cover shrink-0"
            />
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-white">
                Painel de Leads & Comissões (5%)
              </h1>
              <p className="text-xs text-slate-300">
                Drink dos Sonhos • Controle de clientes originados pelo site
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
            >
              Ver Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Feedback Toast/Banner */}
        {feedback && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-[#84CC16]/40 bg-[#84CC16]/15 text-lime-200"
                : "border-rose-400/40 bg-rose-500/15 text-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Fechar aviso"
              className="rounded-lg p-1 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Cards Resumo */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/15 bg-[#14141C] p-5">
            <p className="text-xs font-semibold text-slate-300">
              Total de Leads {hasActiveFilters && "(filtrado)"}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {displayedSummary.totalLeads}
            </p>
            <p className="mt-1 text-xs font-medium text-[#F5B731]">
              {displayedSummary.inNegotiationCount} em negociação
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-[#14141C] p-5">
            <p className="text-xs font-semibold text-slate-300">
              Negócios Fechados {hasActiveFilters && "(filtrado)"}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {displayedSummary.closedCount}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Volume: {formatBrlFromCents(displayedSummary.totalClosedCents)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FF2E93]/45 bg-[#1D111A] p-5">
            <p className="text-xs font-bold text-[#FF7EC1]">
              Comissão 5% Pendente {hasActiveFilters && "(filtrado)"}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {formatBrlFromCents(displayedSummary.totalCommissionPendingCents)}
            </p>
            <p className="mt-1 text-xs text-slate-300">A receber da equipe</p>
          </div>

          <div className="rounded-2xl border border-[#84CC16]/45 bg-[#121A10] p-5">
            <p className="text-xs font-bold text-[#A3E635]">
              Comissão 5% Paga {hasActiveFilters && "(filtrado)"}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {formatBrlFromCents(displayedSummary.totalCommissionPaidCents)}
            </p>
            <p className="mt-1 text-xs text-slate-300">Já acertada</p>
          </div>
        </section>

        {/* Filtros, Ordenação e Ações */}
        <section className="space-y-4 rounded-2xl border border-white/15 bg-[#14141C] p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="sm:col-span-2 lg:col-span-2">
              <label className="block text-[11px] font-semibold uppercase text-slate-300 mb-1">
                Buscar
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Nome, WhatsApp ou bairro..."
                  className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#FF2E93] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-300 mb-1">
                Status do Lead
              </label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
              >
                <option value="ALL">Todos</option>
                <option value="NOVO">Novo</option>
                <option value="EM_NEGOCIACAO">Em Negociação</option>
                <option value="FECHADO">Fechado</option>
                <option value="CANCELADO">Cancelado</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-300 mb-1">
                Comissão
              </label>
              <select
                value={commissionFilter}
                onChange={(e) => {
                  setCommissionFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2 text-sm text-white focus:border-[#FF2E93] focus:outline-none"
              >
                <option value="ALL">Todas</option>
                <option value="PENDENTE">Pendente</option>
                <option value="PAGO">Paga</option>
              </select>
            </div>

            <div className="min-w-0">
              <label className="block text-[11px] font-semibold uppercase text-slate-300 mb-1">
                De
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
                className="block h-[38px] w-full min-w-0 max-w-full appearance-none rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2 text-left text-sm text-white [color-scheme:dark] [&::-webkit-date-and-time-value]:text-left focus:border-[#FF2E93] focus:outline-none"
              />
            </div>

            <div className="min-w-0">
              <label className="block text-[11px] font-semibold uppercase text-slate-300 mb-1">
                Até
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
                className="block h-[38px] w-full min-w-0 max-w-full appearance-none rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-2 text-left text-sm text-white [color-scheme:dark] [&::-webkit-date-and-time-value]:text-left focus:border-[#FF2E93] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-semibold text-slate-300">
                Ordenar por:
              </label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as LeadSortOption);
                  setPage(1);
                }}
                className="rounded-xl border border-white/15 bg-[#0A0A0D] px-3 py-1.5 text-xs font-medium text-white focus:border-[#FF2E93] focus:outline-none"
              >
                <option value="created_desc">Mais recentes</option>
                <option value="event_asc">Data do evento</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
                >
                  <FilterX className="h-3.5 w-3.5 text-[#FF2E93]" />
                  Limpar filtros
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void fetchLeads()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Atualizar
              </button>
              <a
                href={exportUrl}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B731] px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar CSV
              </a>
            </div>
          </div>
        </section>

        {/* Listagem de Leads */}
        <section className="rounded-2xl border border-white/15 bg-[#14141C] overflow-hidden">
          {error ? (
            <div className="p-8 text-center text-sm text-rose-200">{error}</div>
          ) : loading ? (
            <div className="p-8 text-center text-sm text-slate-300">
              Carregando leads...
            </div>
          ) : leads.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-300">
                Nenhum lead encontrado com os filtros atuais.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF2E93]/40 bg-[#FF2E93]/15 px-4 py-2 text-xs font-bold text-white hover:bg-[#FF2E93]/25 transition"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Visualização Mobile (Cartões) */}
              <div className="divide-y divide-white/10 md:hidden">
                {leads.map((lead) => (
                  <article key={lead.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-white text-base">
                          {lead.name}
                        </h3>
                        <p className="text-xs text-slate-300">
                          {lead.whatsapp} • Reg: {formatDateBr(lead.createdAt)}
                        </p>
                        {lead.isPossibleDuplicate && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                            <AlertTriangle className="h-3 w-3" />
                            Possível duplicado
                          </span>
                        )}
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[lead.status]}`}
                      >
                        {STATUS_LABEL[lead.status]}
                      </span>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#0A0A0D] p-3 text-xs space-y-1">
                      <p className="text-slate-200 font-medium">
                        {lead.eventType} ({lead.guestCount} convidados)
                      </p>
                      <p className="text-slate-300">
                        {formatDateBr(lead.eventDate)} • {lead.location}
                      </p>
                      <p
                        className={
                          lead.packageType === "APENAS_DRINKS"
                            ? "font-semibold text-[#F5B731]"
                            : "text-slate-300"
                        }
                      >
                        {lead.packageType === "APENAS_DRINKS"
                          ? "Pacote: Apenas Drinks (R$ 849)"
                          : "Pacote: Drinks + Equipe"}
                      </p>
                      {lead.notes && (
                        <p className="pt-1 text-slate-300 italic">
                          Obs: {lead.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-300">Fechado: </span>
                        <span className="font-semibold text-white">
                          {lead.closedValueCents !== null
                            ? formatBrlFromCents(lead.closedValueCents)
                            : "—"}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-300">Comissão 5%: </span>
                        <span className="font-bold text-[#A3E635]">
                          {formatBrlFromCents(lead.commissionCents)}
                        </span>
                        {lead.status === "FECHADO" && (
                          <span className="ml-1.5 text-[11px] text-slate-300">
                            ({lead.commissionStatus === "PAGO" ? "Paga" : "Pendente"})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <a
                        href={buildClientWhatsappUrl(lead.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/40 bg-[#25D366]/15 px-3 py-2 text-xs font-semibold text-[#4ADE80]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                      {lead.status === "FECHADO" && (
                        <button
                          type="button"
                          disabled={togglingId === lead.id}
                          onClick={() => void handleToggleCommission(lead)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#84CC16]/40 bg-[#84CC16]/15 px-3 py-2 text-xs font-semibold text-lime-200 disabled:opacity-50"
                        >
                          {lead.commissionStatus === "PAGO"
                            ? "Marcar Pendente"
                            : "Marcar Paga"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(lead)}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteLead(lead)}
                        aria-label={`Excluir lead ${lead.name}`}
                        className="inline-flex items-center justify-center rounded-xl border border-rose-400/35 bg-rose-500/15 p-2 text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Visualização Desktop (Tabela) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-[#1A1A24] text-xs uppercase text-slate-300">
                    <tr>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Evento</th>
                      <th className="px-4 py-3">Pacote</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Valor Fechado</th>
                      <th className="px-4 py-3">Comissão (5%)</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-white">
                            {lead.name}
                          </div>
                          <div className="text-xs text-slate-300">
                            {lead.whatsapp} • Reg: {formatDateBr(lead.createdAt)}
                          </div>
                          {lead.isPossibleDuplicate && (
                            <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                              <AlertTriangle className="h-3 w-3" />
                              Possível duplicado
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="text-slate-100">
                            {lead.eventType} ({lead.guestCount} conv.)
                          </div>
                          <div className="text-xs text-slate-300">
                            {formatDateBr(lead.eventDate)} • {lead.location}
                          </div>
                          {lead.notes && (
                            <p
                              title={lead.notes}
                              className="mt-1 max-w-xs truncate text-xs italic text-slate-300"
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
                            <span className="text-slate-200">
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
                        <td className="px-4 py-3.5 font-medium text-slate-100">
                          {lead.closedValueCents !== null
                            ? formatBrlFromCents(lead.closedValueCents)
                            : "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-[#A3E635]">
                            {formatBrlFromCents(lead.commissionCents)}
                          </div>
                          {lead.status === "FECHADO" && (
                            <button
                              type="button"
                              disabled={togglingId === lead.id}
                              onClick={() => void handleToggleCommission(lead)}
                              title="Clique para alternar Paga / Pendente"
                              className={`mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold transition disabled:opacity-50 ${
                                lead.commissionStatus === "PAGO"
                                  ? "border-[#84CC16]/40 bg-[#84CC16]/15 text-lime-200 hover:bg-[#84CC16]/25"
                                  : "border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20"
                              }`}
                            >
                              {lead.commissionStatus === "PAGO"
                                ? "Paga (alternar)"
                                : "Pendente (marcar paga)"}
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <a
                              href={buildClientWhatsappUrl(lead.whatsapp)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Conversar no WhatsApp"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#25D366]/35 bg-[#25D366]/15 px-2.5 py-1.5 text-xs font-semibold text-[#4ADE80] hover:bg-[#25D366]/25 transition"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => openEditModal(lead)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteLead(lead)}
                              title="Excluir lead"
                              aria-label={`Excluir lead ${lead.name}`}
                              className="inline-flex items-center rounded-lg border border-rose-400/35 bg-rose-500/15 p-1.5 text-rose-200 hover:bg-rose-500/25 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginação */}
              {pagination.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#121218] px-4 py-3 text-xs text-slate-300">
                  <span>
                    Página <strong className="text-white">{pagination.page}</strong>{" "}
                    de <strong className="text-white">{pagination.totalPages}</strong>{" "}
                    ({pagination.totalItems} leads)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Anterior
                    </button>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(pagination.totalPages, p + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Próxima
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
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
                <p className="text-xs text-slate-300">
                  {editingLead.eventType} em {formatDateBr(editingLead.eventDate)} •{" "}
                  {editingLead.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingLead(null)}
                aria-label="Fechar modal"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {editingLead.notes && (
              <div className="mb-4 rounded-xl border border-white/10 bg-[#0A0A0D] px-3.5 py-2.5 text-xs text-slate-200">
                <span className="font-semibold text-white">
                  Observação do cliente:
                </span>{" "}
                {editingLead.notes}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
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
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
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

              <div className="flex items-center justify-between rounded-xl border border-[#84CC16]/35 bg-[#84CC16]/10 px-4 py-3">
                <span className="text-xs font-semibold text-slate-200">
                  Comissão calculada (5%):
                </span>
                <span className="text-base font-extrabold text-[#A3E635]">
                  {formatBrlFromCents(previewCents)}
                </span>
              </div>

              {editStatus === "FECHADO" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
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
                    <option value="PAGO">Paga</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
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
                <p role="alert" className="text-xs font-medium text-rose-300">
                  {saveError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5"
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
