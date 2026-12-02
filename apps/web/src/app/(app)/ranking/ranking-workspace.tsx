"use client";

// Aba Ranking (pedidos A16–A23 do Lucas): filtros gerais, indicadores do período e três rankings
// independentes (campanhas, conjuntos, criativos) em modo tabela ou galeria, com a lista de leads
// da linha escolhida. Prévia com dados de exemplo (ranking-sample.ts).

import {
  ArrowDown,
  ArrowUp,
  BadgeDollarSign,
  CalendarCheck,
  CircleHelp,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  List,
  Megaphone,
  MessageCircle,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Trophy,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ads,
  adsets,
  campaigns,
  leadsFor,
  quickPeriods,
  type Level,
  type Platform,
  type RankRow,
} from "./ranking-sample";

type SortKey = "spend" | "leads" | "cpl" | "schedules" | "costPerSchedule" | "sales" | "costPerSale" | "revenue" | "roas";
type Metrics = RankRow & { cpl: number | null; costPerSchedule: number | null; costPerSale: number | null; roas: number };

const sortOptions: { id: SortKey; label: string }[] = [
  { id: "leads", label: "Volume de leads" },
  { id: "cpl", label: "Melhor CPL" },
  { id: "schedules", label: "Agendamentos" },
  { id: "sales", label: "Vendas / fechamentos" },
];

/** Métricas de custo: quanto menor, melhor. */
const lowerIsBetter = new Set<SortKey>(["cpl", "costPerSchedule", "costPerSale"]);

const levels: { id: Level; label: string; icon: typeof Megaphone }[] = [
  { id: "campaigns", label: "Campanhas", icon: Megaphone },
  { id: "adsets", label: "Conjuntos de Anúncios", icon: Layers },
  { id: "ads", label: "Criativos", icon: ImageIcon },
];

const columns: { key: SortKey; label: string }[] = [
  { key: "spend", label: "Investimento" },
  { key: "leads", label: "Leads" },
  { key: "cpl", label: "CPL" },
  { key: "schedules", label: "Agendamentos" },
  { key: "costPerSchedule", label: "Custo por Ag." },
  { key: "sales", label: "Vendas" },
  { key: "costPerSale", label: "Custo por Venda" },
  { key: "revenue", label: "Valor das Vendas" },
  { key: "roas", label: "ROAS" },
];

const brl = (n: number | null) =>
  n == null ? "—" : n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const num = (n: number) => n.toLocaleString("pt-BR");
const dec = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todaySP = () => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));

function rangeFor(id: (typeof quickPeriods)[number]["id"]): [string, string] {
  const t = todaySP();
  const shift = (days: number) => {
    const d = new Date(t);
    d.setDate(d.getDate() - days);
    return d;
  };
  switch (id) {
    case "today":
      return [iso(t), iso(t)];
    case "yesterday":
      return [iso(shift(1)), iso(shift(1))];
    case "7d":
      return [iso(shift(6)), iso(t)];
    case "15d":
      return [iso(shift(14)), iso(t)];
    case "30d":
      return [iso(shift(29)), iso(t)];
    case "month":
      return [iso(new Date(t.getFullYear(), t.getMonth(), 1)), iso(t)];
    case "prev":
      return [iso(new Date(t.getFullYear(), t.getMonth() - 1, 1)), iso(new Date(t.getFullYear(), t.getMonth(), 0))];
  }
}

function withMetrics(r: RankRow, factor: number): Metrics {
  const s = (v: number) => Math.round(v * factor);
  const spend = Math.round(r.spend * factor * 100) / 100;
  const leads = s(r.leads);
  const schedules = s(r.schedules);
  const sales = s(r.sales);
  const revenue = sales * (r.sales ? r.revenue / r.sales : 0);
  return {
    ...r,
    spend,
    leads,
    schedules,
    sales,
    revenue,
    cpl: leads ? spend / leads : null,
    costPerSchedule: schedules ? spend / schedules : null,
    costPerSale: sales ? spend / sales : null,
    roas: spend ? revenue / spend : 0,
  };
}

function compare(a: Metrics, b: Metrics, key: SortKey, dir: "asc" | "desc") {
  const av = a[key] as number | null;
  const bv = b[key] as number | null;
  if (av == null && bv == null) return 0;
  if (av == null) return 1; // sem valor sempre no fim
  if (bv == null) return -1;
  return dir === "asc" ? av - bv : bv - av;
}

function PlatformTag({ platform }: { platform: Platform }) {
  return (
    <span className={`rk-platform rk-platform-${platform}`}>
      <span className="rk-platform-mark" />
      {platform === "meta" ? "Meta Ads" : "Google Ads"}
    </span>
  );
}

export function RankingWorkspace() {
  const [period, setPeriod] = useState<(typeof quickPeriods)[number]["id"] | "custom">("30d");
  const [[from, to], setRange] = useState<[string, string]>(() => rangeFor("30d"));
  const [platform, setPlatform] = useState<"all" | Platform>("all");
  const [campaignId, setCampaignId] = useState("all");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [globalSort, setGlobalSort] = useState<SortKey>("schedules");
  const [level, setLevel] = useState<Level>("campaigns");
  const [mode, setMode] = useState<"table" | "gallery">("table");
  const [sorts, setSorts] = useState<Record<Level, { key: SortKey; dir: "asc" | "desc" }>>({
    campaigns: { key: "schedules", dir: "desc" },
    adsets: { key: "schedules", dir: "desc" },
    ads: { key: "schedules", dir: "desc" },
  });
  // A24: a lista de leads fica sempre à mostra (1º colocado por padrão); clicar numa linha troca.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [leadsHidden, setLeadsHidden] = useState(false);
  /** null volta para o 1º colocado (ao trocar de aba ou período). */
  const setSelected = (row: Metrics | null) => {
    setSelectedId(row?.id ?? null);
    setLeadsHidden(false);
  };
  const [refreshing, setRefreshing] = useState(false);

  const days = Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1);
  const factor = days / 30;

  const chooseQuick = (id: (typeof quickPeriods)[number]["id"]) => {
    setPeriod(id);
    setRange(rangeFor(id));
    setSelected(null);
  };

  const chooseGlobalSort = (key: SortKey) => {
    setGlobalSort(key);
    const dir = lowerIsBetter.has(key) ? "asc" : "desc";
    setSorts({ campaigns: { key, dir }, adsets: { key, dir }, ads: { key, dir } });
  };

  const filterRow = (r: RankRow) =>
    (platform === "all" || r.platform === platform) &&
    (campaignId === "all" || r.campaignId === campaignId) &&
    (status === "all" || (status === "active" ? r.active : !r.active));

  const source = level === "campaigns" ? campaigns : level === "adsets" ? adsets : ads;
  const sort = sorts[level];
  const rows = useMemo(
    () => source.filter(filterRow).map((r) => withMetrics(r, factor)).sort((a, b) => compare(a, b, sort.key, sort.dir)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source, platform, campaignId, status, factor, sort.key, sort.dir],
  );

  // Indicadores sempre pelo nível de campanha (não duplica o investimento).
  const totals = useMemo(() => {
    const list = campaigns.filter(filterRow).map((r) => withMetrics(r, factor));
    const t = list.reduce(
      (acc, r) => ({
        spend: acc.spend + r.spend,
        leads: acc.leads + r.leads,
        schedules: acc.schedules + r.schedules,
        sales: acc.sales + r.sales,
        revenue: acc.revenue + r.revenue,
      }),
      { spend: 0, leads: 0, schedules: 0, sales: 0, revenue: 0 },
    );
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platform, campaignId, status, factor]);

  const rowTotals = rows.reduce(
    (acc, r) => ({
      spend: acc.spend + r.spend,
      leads: acc.leads + r.leads,
      schedules: acc.schedules + r.schedules,
      sales: acc.sales + r.sales,
      revenue: acc.revenue + r.revenue,
    }),
    { spend: 0, leads: 0, schedules: 0, sales: 0, revenue: 0 },
  );

  const selected = leadsHidden ? null : (rows.find((r) => r.id === selectedId) ?? rows[0] ?? null);

  const setColumnSort = (key: SortKey) =>
    setSorts((all) => {
      const cur = all[level];
      const dir = cur.key === key ? (cur.dir === "desc" ? "asc" : "desc") : lowerIsBetter.has(key) ? "asc" : "desc";
      return { ...all, [level]: { key, dir } };
    });

  const maxSortValue = Math.max(1, ...rows.map((r) => (r[sort.key] as number | null) ?? 0));
  const sortLabel = columns.find((c) => c.key === sort.key)?.label ?? "";

  const kpis = [
    { label: "Leads", value: num(totals.leads), delta: "+12,4%", icon: UsersRound },
    { label: "Agendamentos", value: num(totals.schedules), delta: "+18,7%", icon: CalendarCheck },
    { label: "Vendas / Fechamentos", value: num(totals.sales), delta: "+26,3%", icon: ShoppingBag },
    { label: "Valor das Vendas", value: brl(totals.revenue), delta: "+32,1%", icon: BadgeDollarSign },
    { label: "Investimento", value: brl(totals.spend), delta: null, icon: Wallet },
    { label: "ROAS", value: dec(totals.spend ? totals.revenue / totals.spend : 0), delta: "+32,1%", icon: TrendingUp },
  ];

  const firstCol = level === "campaigns" ? "Campanha" : level === "adsets" ? "Conjunto" : "Criativo";

  return (
    <section className="rk">
      <header className="rk-head">
        <Trophy size={30} className="rk-head-icon" />
        <div>
          <h1>Ranking de Desempenho</h1>
          <p>Compare o desempenho das suas campanhas, conjuntos e criativos com base em leads, custos, agendamentos e vendas.</p>
        </div>
        <button type="button" className="rk-help" title="Os rankings cruzam os dados das plataformas com as conversões registradas no RastrackDash.">
          <CircleHelp size={15} /> Ajuda
        </button>
      </header>

      <div className="rk-filters">
        <div className="rk-filter-row">
          <label className="rk-field rk-field-period">
            <span>Período</span>
            <div className="rk-dates">
              <input
                type="date"
                value={from}
                max={to}
                onChange={(e) => {
                  setPeriod("custom");
                  setRange([e.target.value, to]);
                }}
              />
              <span>–</span>
              <input
                type="date"
                value={to}
                min={from}
                onChange={(e) => {
                  setPeriod("custom");
                  setRange([from, e.target.value]);
                }}
              />
            </div>
          </label>
          <div className="rk-quick">
            {quickPeriods.map((p) => (
              <button key={p.id} type="button" className={period === p.id ? "active" : ""} onClick={() => chooseQuick(p.id)}>
                {p.label}
              </button>
            ))}
            <button type="button" className={period === "custom" ? "active" : ""} onClick={() => setPeriod("custom")}>
              Personalizado
            </button>
          </div>
        </div>
        <div className="rk-filter-row rk-filter-grid">
          <label className="rk-field">
            <span>Plataforma</span>
            <select value={platform} onChange={(e) => setPlatform(e.target.value as typeof platform)}>
              <option value="all">Todas as plataformas</option>
              <option value="meta">Meta Ads</option>
              <option value="google">Google Ads</option>
            </select>
          </label>
          <label className="rk-field">
            <span>Campanha</span>
            <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
              <option value="all">Todas as campanhas</option>
              {campaigns
                .filter((c) => platform === "all" || c.platform === platform)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="rk-field">
            <span>Status dos anúncios</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              <option value="all">Todos</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
            </select>
          </label>
          <label className="rk-field">
            <span>Classificar por</span>
            <select value={globalSort} onChange={(e) => chooseGlobalSort(e.target.value as SortKey)}>
              {sortOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="rk-refresh"
            onClick={() => {
              setRefreshing(true);
              setTimeout(() => setRefreshing(false), 700);
            }}
          >
            <RefreshCw size={15} className={refreshing ? "rk-spin" : ""} /> Atualizar
          </button>
        </div>
      </div>

      <div className="rk-kpis">
        {kpis.map((k) => (
          <div key={k.label} className="rk-kpi">
            <k.icon size={22} className="rk-kpi-icon" />
            <div>
              <span>{k.label}</span>
              <strong>{k.value}</strong>
              {k.delta && (
                <em>
                  <ArrowUp size={11} /> {k.delta} <small>vs. período anterior</small>
                </em>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="rk-board">
        <div className="rk-tabs">
          {levels.map((l) => (
            <button
              key={l.id}
              type="button"
              className={level === l.id ? "active" : ""}
              onClick={() => {
                setLevel(l.id);
                setSelected(null);
              }}
            >
              <l.icon size={16} /> {l.label}
            </button>
          ))}
          <div className="rk-modes">
            <button type="button" className={mode === "table" ? "active" : ""} onClick={() => setMode("table")}>
              <List size={14} /> Modo ranking
            </button>
            <button type="button" className={mode === "gallery" ? "active" : ""} onClick={() => setMode("gallery")}>
              <LayoutGrid size={14} /> Modo galeria
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="rk-empty">Nada encontrado com esses filtros.</p>
        ) : mode === "table" ? (
          <div className="rk-table-wrap">
            <table className="rk-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th className="rk-left">{firstCol}</th>
                  <th className="rk-left">Plataforma</th>
                  <th className="rk-left">Status</th>
                  {columns.map((c) => (
                    <th key={c.key}>
                      <button type="button" className={sort.key === c.key ? "sorted" : ""} onClick={() => setColumnSort(c.key)}>
                        {c.label}
                        {sort.key === c.key ? sort.dir === "desc" ? <ArrowDown size={12} /> : <ArrowUp size={12} /> : <span className="rk-sort-hint">↕</span>}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id} className={selected?.id === r.id ? "selected" : ""} onClick={() => setSelected(r)}>
                    <td>
                      <span className={`rk-pos rk-pos-${i + 1}`}>{i + 1}</span>
                    </td>
                    <td className="rk-left rk-name">
                      {r.name}
                      {level !== "campaigns" && <small>{level === "ads" ? `${r.campaign} · ${r.adset}` : r.campaign}</small>}
                    </td>
                    <td className="rk-left">
                      <PlatformTag platform={r.platform} />
                    </td>
                    <td className="rk-left">
                      <span className={`rk-status${r.active ? " on" : ""}`}>{r.active ? "Ativa" : "Inativa"}</span>
                    </td>
                    <td>{brl(r.spend)}</td>
                    <td>{num(r.leads)}</td>
                    <td>{brl(r.cpl)}</td>
                    <td className="rk-hl">{num(r.schedules)}</td>
                    <td>{brl(r.costPerSchedule)}</td>
                    <td className="rk-hl-sales">{num(r.sales)}</td>
                    <td>{brl(r.costPerSale)}</td>
                    <td>{brl(r.revenue)}</td>
                    <td className="rk-roas">{dec(r.roas)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td />
                  <td className="rk-left" colSpan={3}>
                    Total geral
                  </td>
                  <td>{brl(rowTotals.spend)}</td>
                  <td>{num(rowTotals.leads)}</td>
                  <td>{brl(rowTotals.leads ? rowTotals.spend / rowTotals.leads : null)}</td>
                  <td className="rk-hl">{num(rowTotals.schedules)}</td>
                  <td>{brl(rowTotals.schedules ? rowTotals.spend / rowTotals.schedules : null)}</td>
                  <td className="rk-hl-sales">{num(rowTotals.sales)}</td>
                  <td>{brl(rowTotals.sales ? rowTotals.spend / rowTotals.sales : null)}</td>
                  <td>{brl(rowTotals.revenue)}</td>
                  <td className="rk-roas">{dec(rowTotals.spend ? rowTotals.revenue / rowTotals.spend : 0)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className="rk-gallery">
            {rows.map((r, i) => {
              const v = (r[sort.key] as number | null) ?? 0;
              const pct = lowerIsBetter.has(sort.key)
                ? Math.max(8, Math.round((1 - v / (maxSortValue * 1.15)) * 100))
                : Math.max(4, Math.round((v / maxSortValue) * 100));
              return (
                <button key={r.id} type="button" className={`rk-card${selected?.id === r.id ? " selected" : ""}`} onClick={() => setSelected(r)}>
                  <span className={`rk-pos rk-pos-${i + 1}`}>{pad(i + 1)}</span>
                  <span className={`rk-thumb rk-thumb-${r.platform}`}>
                    {level === "ads" ? <ImageIcon size={20} /> : level === "adsets" ? <Layers size={20} /> : <Megaphone size={20} />}
                  </span>
                  <span className="rk-card-body">
                    <strong>{r.name}</strong>
                    <small>{level === "campaigns" ? (r.platform === "meta" ? "Meta Ads" : "Google Ads") : level === "ads" ? `${r.campaign} · ${r.adset}` : r.campaign}</small>
                    <span className="rk-bar">
                      <span style={{ width: `${pct}%` }} />
                    </span>
                    <small>Investimento: {brl(r.spend)}</small>
                  </span>
                  <span className="rk-card-metric">
                    <strong>{lowerIsBetter.has(sort.key) || sort.key === "spend" || sort.key === "revenue" ? brl(r[sort.key] as number | null) : sort.key === "roas" ? dec(r.roas) : num(v)}</strong>
                    <small>{sortLabel}</small>
                  </span>
                </button>
              );
            })}
            <div className="rk-gallery-totals">
              <div>
                <span>Investimento total</span>
                <strong>{brl(rowTotals.spend)}</strong>
              </div>
              <div>
                <span>Agendamentos</span>
                <strong>{num(rowTotals.schedules)}</strong>
              </div>
              <div>
                <span>Fechamentos</span>
                <strong>{num(rowTotals.sales)}</strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <div className="rk-leads">
          <header>
            {/* A25/A26: título "Agendamentos rastreados" com subtítulo, como no exemplo do Lucas. */}
            <CalendarCheck size={22} className="rk-leads-icon" />
            <div className="rk-leads-title">
              <div>
                <h2>Agendamentos rastreados</h2>
                <span className="rk-badge">{num(selected.schedules)} agendamentos</span>
              </div>
              <p>
                Visualize os leads que agendaram e acompanhe sua evolução na jornada de conversão.
              </p>
            </div>
            <button type="button" className="rk-close" onClick={() => setLeadsHidden(true)} aria-label="Fechar lista de leads">
              <X size={18} />
            </button>
          </header>
          <table className="rk-table rk-leads-table">
            <thead>
              <tr>
                <th>#</th>
                <th className="rk-left">Lead</th>
                <th className="rk-left">WhatsApp</th>
                <th className="rk-left">Primeiro contato</th>
                <th className="rk-left">Agendamento</th>
                <th className="rk-left">Etapa da jornada</th>
                <th>Valor</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {leadsFor(selected).map((l, i) => (
                <tr key={`${l.name}-${i}`}>
                  <td>{i + 1}</td>
                  <td className="rk-left">
                    <span className="rk-lead">
                      <span className="rk-avatar" style={{ background: `hsl(${l.hue} 45% 28%)` }}>
                        {l.initials}
                      </span>
                      {l.name}
                    </span>
                  </td>
                  <td className="rk-left rk-phone">
                    <MessageCircle size={13} /> {l.phone}
                  </td>
                  <td className="rk-left">{l.firstContact}</td>
                  <td className="rk-left">{l.schedule}</td>
                  <td className="rk-left">
                    <span className={`conv-stage conv-stage-${l.stage}`}>{l.stage === "compra" ? "Compra" : "Agendado"}</span>
                  </td>
                  <td>{brl(l.value)}</td>
                  <td>
                    <Link href="/conversations" className="rk-open">
                      <MessageCircle size={13} /> Abrir conversa
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="rk-note">Dados fictícios para demonstrar o layout e a classificação. Nada aqui vem das contas de anúncio ainda.</p>
    </section>
  );
}
