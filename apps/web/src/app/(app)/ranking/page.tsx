import type { CampaignReportRowDto, ReportOverviewDto } from "@wpptrack/shared";
import { Trophy } from "lucide-react";
import { formatReportMoney } from "../../../lib/report-currency";
import { isApiRequestError, serverApiFetch } from "../../../lib/server-api";

export const metadata = { title: "Ranking" };

const counts = new Intl.NumberFormat("pt-BR");
const ratios = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const fields = {
  leads: "Leads novos",
  purchases: "Compras registradas",
  roas: "ROAS de aquisição",
} as const;

function dateInput(value: string | string[] | undefined): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? value : "";
}

export default async function RankingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const since = dateInput(params.since);
  const until = dateInput(params.until);
  const invalidPeriod = Boolean(
    (params.since || params.until) && (!since || !until || since > until),
  );
  const sort = params.sort === "purchases" || params.sort === "roas" ? params.sort : "leads";
  const accountId = typeof params.adAccountId === "string" ? params.adAccountId : "";
  const query = new URLSearchParams();
  if (since && until) {
    query.set("since", since);
    query.set("until", until);
  }
  if (accountId) query.set("adAccountId", accountId);

  let report: ReportOverviewDto | undefined;
  let message = invalidPeriod ? "Informe um período válido, com início e fim." : "";
  if (!invalidPeriod) {
    try {
      report = await serverApiFetch<ReportOverviewDto>(`/reports/campaigns?${query}`);
    } catch (error) {
      message = isApiRequestError(error) && error.status === 403
        ? "Seu acesso não tem permissão para consultar estes relatórios."
        : "Não foi possível carregar os relatórios. Tente atualizar.";
    }
  }

  const metric = (row: CampaignReportRowDto) => {
    if (sort === "purchases") return row.purchases;
    if (sort === "roas") return row.roasAcquisition ?? -1;
    return row.realConversations;
  };
  const hasActivity = (row: CampaignReportRowDto) =>
    row.spendCents > 0 || row.metaConversationsStarted > 0;
  const rows = [...(report?.campaigns ?? [])].sort(
    (a, b) =>
      Number(b.status === "active") - Number(a.status === "active") ||
      metric(b) - metric(a) ||
      Number(hasActivity(b)) - Number(hasActivity(a)) ||
      a.name.localeCompare(b.name, "pt-BR"),
  );
  const accounts = new Map<string, string>();
  for (const row of rows) {
    if (row.adAccountId) accounts.set(row.adAccountId, row.adAccountName ?? row.adAccountId);
  }
  if (accountId && !accounts.has(accountId)) accounts.set(accountId, accountId);

  return (
    <section className="rk">
      <header className="rk-head">
        <Trophy size={30} className="rk-head-icon" />
        <div>
          <h1>Ranking de Desempenho</h1>
          <p>Campanhas da Meta Ads · Dados de Relatórios{report ? ` · ${report.rangeLabel}` : ""}</p>
        </div>
      </header>
      <form className="rk-filters" action="/ranking" method="get">
        <div className="rk-filter-row rk-filter-grid">
          <label className="rk-field">Início
            <input type="date" name="since" defaultValue={since || report?.since || ""} />
          </label>
          <label className="rk-field">Fim
            <input type="date" name="until" defaultValue={until || report?.until || ""} />
          </label>
          <label className="rk-field">Conta de anúncios
            <select name="adAccountId" defaultValue={accountId}>
              <option value="">Todas as contas</option>
              {[...accounts].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label className="rk-field">Classificar por
            <select name="sort" defaultValue={sort}>
              {Object.entries(fields).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <button className="rk-refresh" type="submit">Atualizar</button>
        </div>
      </form>
      <p className="muted">
        Agendamentos, conjuntos, criativos e Google Ads estão indisponíveis neste Ranking.
      </p>
      <div className="rk-board">
        {message ? <p className="rk-empty" role="alert">{message}</p> : rows.length === 0 ? (
          <p className="rk-empty">Nenhuma campanha encontrada neste período.</p>
        ) : (
          <div className="rk-table-wrap">
            <table className="rk-table">
              <thead><tr>
                <th scope="col">#</th>
                <th scope="col" className="rk-left">Campanha</th>
                <th scope="col">Investimento</th>
                <th scope="col">Leads novos</th>
                <th scope="col">CPL</th>
                <th scope="col">Compras registradas</th>
                <th scope="col">Receita atribuída</th>
                <th scope="col">ROAS de aquisição</th>
              </tr></thead>
              <tbody>
                {rows.map((row, index) => {
                  const currency = row.currency ?? report?.currency;
                  const money = (cents: number | null) => currency || report?.currency !== null
                    ? formatReportMoney(cents, currency) : "Indisponível";
                  return (
                    <tr key={row.id}>
                      <td><span className={`rk-pos rk-pos-${index + 1}`}>{index + 1}</span></td>
                      <th scope="row" className="rk-left">{row.name}</th>
                      <td>{money(row.spendCents)}</td>
                      <td>{counts.format(row.realConversations)}</td>
                      <td>{money(row.costPerRealConversationCents)}</td>
                      <td>{counts.format(row.purchases)}</td>
                      <td>{money(row.trafficRevenueCents)}</td>
                      <td>{row.roasAcquisition === null ? "Indisponível" : ratios.format(row.roasAcquisition)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
