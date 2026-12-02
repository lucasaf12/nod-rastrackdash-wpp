"use client";

// Aba Conversas (pedidos A01–A07 do Lucas): lista de conversas com filtros e tag de origem,
// conversa no meio (estilo WhatsApp Web) e painel do lead à direita com rastreamento, etapa
// da jornada e tempos de atendimento. Por enquanto só visual, com dados de exemplo e estado local.

import {
  Check,
  CheckCheck,
  ChevronDown,
  ExternalLink,
  EllipsisVertical,
  ListFilter,
  MessageSquareText,
  Mic,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Search,
  Smile,
  Sparkles,
  StickyNote,
  Tag,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  originLabel,
  sampleConversations,
  stageOptions,
  type ChatMessage,
  type Conversation,
  type LeadOrigin,
  type LeadStage,
} from "./conversations-sample";

type Filter = "all" | "unread" | "meta" | "google";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "Tudo" },
  { id: "unread", label: "Não lidas" },
  { id: "meta", label: "Meta Ads" },
  { id: "google", label: "Google Ads" },
];

const DEMO_USER = "Você (demonstração)";

const dateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).replace(",", " às")
    : "—";

const timeOnly = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });

const dayKey = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

function duration(fromIso: string, toIso: string | null): string {
  if (!toIso) return "sem resposta ainda";
  const min = Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 60000);
  if (min < 1) return "menos de 1 minuto";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  return `${h} h ${min % 60} min`;
}

type StageModalState = { stage: LeadStage; value: string; date: string; time: string };

const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** "1.234,5" -> 123450; vazio ou inválido -> null (o valor é opcional). */
function parseBrl(text: string): number | null {
  const clean = text.replace(/[^\d,]/g, "").replace(",", ".");
  if (!clean) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

function newStageModal(stage: LeadStage): StageModalState {
  const now = new Date();
  const local = new Date(now.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    stage,
    value: "",
    date: `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}`,
    time: `${pad(local.getHours())}:${pad(local.getMinutes())}`,
  };
}

const valueCopy: Record<LeadStage, { label: string; hint: string }> = {
  contato: { label: "Valor (R$)", hint: "" },
  agendado: { label: "Valor da consulta (R$)", hint: "Informe o valor da consulta agendada." },
  compra: { label: "Valor da venda (R$)", hint: "Informe o valor do tratamento ou procedimento fechado." },
};

function StageModal({
  state,
  origin,
  onChange,
  onCancel,
  onConfirm,
}: {
  state: StageModalState;
  origin: LeadOrigin;
  onChange: (s: StageModalState) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const option = stageOptions.find((s) => s.id === state.stage)!;
  const copy = valueCopy[state.stage];
  return (
    <div className="conv-modal-backdrop" role="presentation" onClick={onCancel}>
      <div className="conv-modal" role="dialog" aria-modal="true" aria-label="Alterar etapa da jornada" onClick={(e) => e.stopPropagation()}>
        <h2>Alterar etapa da jornada</h2>
        <label className="conv-field">
          <span>Etapa da jornada</span>
          <select value={state.stage} onChange={(e) => onChange({ ...state, stage: e.target.value as LeadStage })}>
            <option value="agendado">Agendado</option>
            <option value="compra">Compra</option>
          </select>
        </label>
        <label className="conv-field">
          <span>{copy.label}</span>
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={state.value}
            onChange={(e) => onChange({ ...state, value: e.target.value.replace(/[^\d.,]/g, "") })}
          />
          <small>{copy.hint} Opcional.</small>
        </label>
        <div className="conv-field-row">
          <label className="conv-field">
            <span>Data da conversão</span>
            <input type="date" value={state.date} onChange={(e) => onChange({ ...state, date: e.target.value })} />
          </label>
          <label className="conv-field">
            <span>Horário da conversão</span>
            <input type="time" value={state.time} onChange={(e) => onChange({ ...state, time: e.target.value })} />
          </label>
        </div>
        <div className="conv-modal-event">
          <span>{origin === "google" ? "Conversão Google Ads associada" : "Evento Meta associado"}</span>
          <strong>
            {origin === "organic" ? "Nenhum (lead sem origem rastreada)" : origin === "google" ? option.googleAction : option.metaEvent}
          </strong>
          {origin !== "organic" && parseBrl(state.value) != null && (
            <small>Enviado com o valor de {brl(parseBrl(state.value)!)}.</small>
          )}
        </div>
        <div className="conv-modal-actions">
          <button type="button" className="conv-btn-ghost" onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className="conv-btn-primary" onClick={onConfirm} disabled={!state.date || !state.time}>
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}

function copilotSuggestion(c: Conversation): string {
  const first = c.name.split(" ")[0];
  if (c.stage === "compra") return `${first}, que bom ter você com a gente! Posso te ajudar a agendar o retorno ou a próxima sessão?`;
  if (c.stage === "agendado") return `Oi, ${first}! Passando para confirmar a sua avaliação. Está tudo certo para o horário combinado?`;
  return `Oi, ${first}! Que bom falar com você. Para te indicar o melhor tratamento, me conta: você já fez algum procedimento estético antes?`;
}

function OriginTag({ origin, compact = false }: { origin: LeadOrigin; compact?: boolean }) {
  return (
    <span className={`conv-origin conv-origin-${origin}`} title={originLabel[origin]}>
      {compact && origin !== "organic" ? (origin === "meta" ? "Meta" : "Google") : originLabel[origin]}
    </span>
  );
}

function StageChip({ stage }: { stage: LeadStage }) {
  const option = stageOptions.find((s) => s.id === stage)!;
  return <span className={`conv-stage conv-stage-${stage}`}>{option.label}</span>;
}

function Avatar({ c, size = 44 }: { c: Conversation; size?: number }) {
  return (
    <span
      className="conv-avatar"
      style={{ width: size, height: size, background: `hsl(${c.avatarHue} 45% 28%)`, fontSize: size * 0.34 }}
      aria-hidden
    >
      {c.initials}
      {c.kind === "private" && <span className="conv-avatar-wa" />}
    </span>
  );
}

export function ConversationsWorkspace() {
  const [conversations, setConversations] = useState(sampleConversations);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(sampleConversations[0].id);
  const [panelOpen, setPanelOpen] = useState(true);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [stageModal, setStageModal] = useState<StageModalState | null>(null);
  const [messageSearch, setMessageSearch] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tagInput, setTagInput] = useState<string | null>(null);
  const [stageMenu, setStageMenu] = useState(false);
  const [composerMode, setComposerMode] = useState<"reply" | "note">("reply");
  const [draft, setDraft] = useState("");
  const [sentEvents, setSentEvents] = useState<Record<string, string[]>>({});
  const [showFullAdText, setShowFullAdText] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations.filter((c) => {
      if (q && !c.name.toLowerCase().includes(q) && !c.phone.includes(q)) return false;
      switch (filter) {
        case "unread":
          return c.unread > 0;
        case "meta":
          return c.origin === "meta";
        case "google":
          return c.origin === "google";
        default:
          return true;
      }
    });
  }, [conversations, filter, query]);

  const selected = conversations.find((c) => c.id === selectedId) ?? conversations[0];

  const update = (id: string, change: (c: Conversation) => Conversation) =>
    setConversations((all) => all.map((c) => (c.id === id ? change(c) : c)));

  const openConversation = (id: string) => {
    setSelectedId(id);
    setMessageSearch(null);
    setMenuOpen(false);
    setStageMenu(false);
    setTagInput(null);
    setShowFullAdText(false);
    setCopilotOpen(false);
    setStageModal(null);
    update(id, (c) => ({ ...c, unread: 0 }));
  };

  // A10: Agendado e Compra abrem a janela de confirmação com valor, data e horário.
  const changeStage = (stage: LeadStage) => {
    setStageMenu(false);
    if (stage === selected.stage) return;
    if (stage === "agendado" || stage === "compra") {
      setStageModal(newStageModal(stage));
      return;
    }
    applyStage(stage, new Date().toISOString(), null);
  };

  const applyStage = (stage: LeadStage, at: string, valueCents: number | null) => {
    update(selected.id, (c) => ({
      ...c,
      stage,
      stageHistory: [...c.stageHistory, { stage, at, by: DEMO_USER, valueCents }],
    }));
    if (selected.origin !== "organic") {
      setSentEvents((all) => {
        const done = all[selected.id] ?? [];
        return done.includes(stage) ? all : { ...all, [selected.id]: [...done, stage] };
      });
    }
  };

  const addTag = () => {
    const tag = tagInput?.trim();
    if (tag && !selected.tags.includes(tag)) update(selected.id, (c) => ({ ...c, tags: [...c.tags, tag] }));
    setTagInput(null);
  };

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const message: ChatMessage = {
      id: `local-${Date.now()}`,
      from: composerMode === "note" ? "note" : "agent",
      agent: DEMO_USER,
      text,
      at: new Date().toISOString(),
    };
    update(selected.id, (c) => ({
      ...c,
      messages: [...c.messages, message],
      firstResponseAt: c.firstResponseAt ?? (composerMode === "reply" ? message.at : null),
    }));
    setDraft("");
  };

  const lastPreview = (c: Conversation) => {
    const last = c.messages[c.messages.length - 1];
    return last ? last.text : "";
  };

  const search = messageSearch?.trim().toLowerCase() ?? "";
  const messages = search
    ? selected.messages.filter((m) => m.text.toLowerCase().includes(search))
    : selected.messages;

  const firstLeadMessage = selected.messages.find((m) => m.from === "lead");
  const lastMessage = selected.messages[selected.messages.length - 1];
  const lastStageChange = selected.stageHistory[selected.stageHistory.length - 1];
  const stageOption = stageOptions.find((s) => s.id === selected.stage)!;
  const eventsSent = sentEvents[selected.id] ?? [];

  return (
    <section className={`conv-workspace${panelOpen ? "" : " conv-panel-closed"}`}>
      {/* 1ª seção: lista de conversas */}
      <aside className="conv-list" aria-label="Lista de conversas">
        <div className="conv-list-top">
          <label className="conv-search">
            <Search size={15} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Buscar em ${conversations.length} conversas`}
            />
          </label>
          <button className="conv-icon-btn" type="button" title="Filtros avançados">
            <ListFilter size={16} />
          </button>
          <button className="conv-icon-btn" type="button" title="Nova conversa">
            <Plus size={16} />
          </button>
        </div>
        <div className="conv-filters" role="tablist">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`conv-filter${filter === f.id ? " active" : ""}${f.id === "meta" || f.id === "google" ? ` conv-filter-${f.id}` : ""}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <ul className="conv-items">
          {visible.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={`conv-item${c.id === selected.id ? " selected" : ""}`}
                onClick={() => openConversation(c.id)}
              >
                <Avatar c={c} />
                <span className="conv-item-body">
                  <span className="conv-item-row">
                    <strong className="conv-item-name">{c.name}</strong>
                    {c.origin !== "organic" && <OriginTag origin={c.origin} compact />}
                    <span className={`conv-item-time${c.unread ? " unread" : ""}`}>{c.listTime}</span>
                  </span>
                  <span className="conv-item-row">
                    <span className="conv-item-preview">
                      {c.messages[c.messages.length - 1]?.from === "agent" && <CheckCheck size={14} />}
                      {lastPreview(c)}
                    </span>
                    {c.unread > 0 && <span className="conv-unread">{c.unread}</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {visible.length === 0 && <li className="conv-empty">Nenhuma conversa neste filtro.</li>}
        </ul>
      </aside>

      {/* 2ª seção: conversa */}
      <div className="conv-chat">
        <header className="conv-chat-head">
          <Avatar c={selected} size={40} />
          <div className="conv-chat-id">
            <strong>{selected.name}</strong>
            <span>
              {selected.phone} · via {selected.channel}
            </span>
          </div>
          <div className="conv-chat-actions">
            <OriginTag origin={selected.origin} />
            <button
              type="button"
              className={`conv-icon-btn${messageSearch !== null ? " active" : ""}`}
              onClick={() => setMessageSearch((s) => (s === null ? "" : null))}
              title="Pesquisar mensagens"
            >
              <Search size={16} />
            </button>
            <div className="conv-menu-wrap">
              <button type="button" className="conv-icon-btn" onClick={() => setMenuOpen((o) => !o)} title="Mais opções">
                <EllipsisVertical size={16} />
              </button>
              {menuOpen && (
                <div className="conv-menu" role="menu">
                  <button type="button" onClick={() => setMenuOpen(false)}>Marcar como não lida</button>
                  <button type="button" onClick={() => setMenuOpen(false)}>Transferir atendimento</button>
                  <button type="button" onClick={() => setMenuOpen(false)}>Exportar conversa</button>
                  <button type="button" onClick={() => setMenuOpen(false)}>Arquivar</button>
                </div>
              )}
            </div>
            <button
              type="button"
              className="conv-icon-btn"
              onClick={() => setPanelOpen((o) => !o)}
              title={panelOpen ? "Recolher dados do lead" : "Abrir dados do lead"}
            >
              {panelOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
            </button>
          </div>
        </header>

        <div className="conv-tags">
          {selected.tags.map((t) => (
            <span key={t} className="conv-tag">
              {t}
              <button
                type="button"
                aria-label={`Remover tag ${t}`}
                onClick={() => update(selected.id, (c) => ({ ...c, tags: c.tags.filter((x) => x !== t) }))}
              >
                <X size={11} />
              </button>
            </span>
          ))}
          {tagInput === null ? (
            <button type="button" className="conv-tag-add" onClick={() => setTagInput("")}>
              <Tag size={12} /> Adicionar tag
            </button>
          ) : (
            <form
              className="conv-tag-form"
              onSubmit={(e) => {
                e.preventDefault();
                addTag();
              }}
            >
              <input autoFocus value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="Nome da tag" onBlur={addTag} />
            </form>
          )}
          {messageSearch !== null && (
            <label className="conv-msg-search">
              <Search size={13} />
              <input
                autoFocus
                value={messageSearch}
                onChange={(e) => setMessageSearch(e.target.value)}
                placeholder="Pesquisar nesta conversa"
              />
              <span>{search ? `${messages.length} resultado(s)` : ""}</span>
            </label>
          )}
        </div>


        <div className="conv-messages">
          {messages.map((m, i) => {
            const showDay = i === 0 || dayKey(messages[i - 1].at) !== dayKey(m.at);
            return (
              <div key={m.id} className="conv-msg-block">
                {showDay && <div className="conv-day">{dayKey(m.at)}</div>}
                <div className={`conv-msg conv-msg-${m.from}`}>
                  {m.from === "note" && (
                    <span className="conv-note-label">
                      <StickyNote size={12} /> Nota interna
                    </span>
                  )}
                  {m.quoted && (
                    <span className="conv-quote">
                      <strong>{selected.name}</strong>
                      {m.quoted}
                    </span>
                  )}
                  <span className="conv-msg-text">{m.text}</span>
                  <span className="conv-msg-meta">
                    {m.agent && m.from !== "lead" ? `${m.agent} · ` : ""}
                    {timeOnly(m.at)}
                    {m.from === "agent" && <CheckCheck size={13} />}
                  </span>
                </div>
              </div>
            );
          })}
          {messages.length === 0 && <div className="conv-empty">Nenhuma mensagem encontrada.</div>}
        </div>

        <footer className="conv-composer">
          <div className="conv-composer-tabs">
            <button type="button" className={composerMode === "reply" ? "active" : ""} onClick={() => setComposerMode("reply")}>
              <MessageSquareText size={13} /> Responder
            </button>
            <button type="button" className={composerMode === "note" ? "active" : ""} onClick={() => setComposerMode("note")}>
              <StickyNote size={13} /> Nota interna
            </button>
            <button
              type="button"
              className={`conv-copilot-btn${copilotOpen ? " active" : ""}`}
              onClick={() => setCopilotOpen((o) => !o)}
              title="Copiloto: agente de IA que sugere respostas"
            >
              <Sparkles size={13} /> Copiloto
            </button>
          </div>
          {copilotOpen && (
            <div className="conv-copilot">
              <div className="conv-copilot-head">
                <Sparkles size={14} />
                <strong>Sugestão do Copiloto</strong>
                <span>agente de IA · em breve</span>
              </div>
              <p>{copilotSuggestion(selected)}</p>
              <div className="conv-copilot-actions">
                <button
                  type="button"
                  onClick={() => {
                    setComposerMode("reply");
                    setDraft(copilotSuggestion(selected));
                    setCopilotOpen(false);
                  }}
                >
                  Usar sugestão
                </button>
                <span>Na prévia a sugestão é fixa; o agente de IA ainda não está ligado.</span>
              </div>
            </div>
          )}
          <div className={`conv-composer-box${composerMode === "note" ? " note" : ""}`}>
            <button type="button" className="conv-icon-btn" title="Anexar">
              <Plus size={16} />
            </button>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder={composerMode === "note" ? "Nota visível só para a equipe…" : `Escreva para ${selected.name.split(" ")[0]}…`}
            />
            <button type="button" className="conv-icon-btn" title="Emojis">
              <Smile size={16} />
            </button>
            <button type="button" className="conv-icon-btn" title="Áudio">
              <Mic size={16} />
            </button>
          </div>
        </footer>
      </div>

      {/* 3ª seção: painel do lead */}
      {panelOpen && (
        <aside className="conv-panel" aria-label="Informações do lead">
          <div className="conv-panel-id">
            <Avatar c={selected} size={52} />
            <div>
              <strong>{selected.name}</strong>
              <span>{selected.phone}</span>
              <span className="conv-panel-chips">
                <OriginTag origin={selected.origin} />
                <StageChip stage={selected.stage} />
              </span>
            </div>
          </div>

          <section className="conv-card">
            <div className="conv-card-head">
              <h3>Etapa da jornada</h3>
              <div className="conv-menu-wrap">
                <button type="button" className={`conv-stage-btn conv-stage-${selected.stage}`} onClick={() => setStageMenu((o) => !o)}>
                  {stageOption.label} <ChevronDown size={14} />
                </button>
                {stageMenu && (
                  <div className="conv-menu conv-menu-right" role="menu">
                    {stageOptions.map((s) => (
                      <button key={s.id} type="button" onClick={() => changeStage(s.id)}>
                        <span className={`conv-dot conv-stage-${s.id}`} />
                        {s.label}
                        {s.id === selected.stage && <Check size={13} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <table className="conv-event-map">
              <thead>
                <tr>
                  <th>Etapa</th>
                  <th>{selected.origin === "google" ? "Conversão Google Ads" : "Evento Meta"}</th>
                </tr>
              </thead>
              <tbody>
                {stageOptions.map((s) => {
                  const reached = selected.stageHistory.some((h) => h.stage === s.id) || eventsSent.includes(s.id);
                  return (
                    <tr key={s.id} className={s.id === selected.stage ? "current" : ""}>
                      <td>
                        <span className={`conv-dot conv-stage-${s.id}`} /> {s.label}
                      </td>
                      <td>
                        {selected.origin === "google" ? s.googleAction : s.metaEvent}
                        {selected.origin !== "organic" && reached && <span className="conv-sent">enviado 1×</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {selected.origin === "organic" && (
              <p className="conv-hint">Lead sem origem rastreada: a mudança de etapa fica só no histórico, sem evento para as plataformas.</p>
            )}
            <ol className="conv-history">
              {[...selected.stageHistory].reverse().map((h, i) => (
                <li key={`${h.stage}-${h.at}-${i}`}>
                  <StageChip stage={h.stage} />
                  <span>
                    {dateTime(h.at)} · {h.by}
                    {h.valueCents != null && <strong className="conv-history-value"> · {brl(h.valueCents)}</strong>}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="conv-card">
            <h3>Origem do lead</h3>
            {selected.tracking ? (
              <>
                <div className="conv-ad">
                  <span className={`conv-ad-thumb conv-ad-thumb-${selected.origin}`}>{selected.tracking.ad.slice(0, 2).toUpperCase()}</span>
                  <div>
                    <strong>{selected.tracking.ad}</strong>
                    <a href="#" onClick={(e) => e.preventDefault()} className="conv-link">
                      Ver anúncio <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
                <dl className="conv-dl">
                  <dt>Plataforma</dt>
                  <dd>
                    {originLabel[selected.origin]}
                    {selected.tracking.network ? ` · ${selected.tracking.network}` : ""}
                  </dd>
                  <dt>Campanha</dt>
                  <dd>{selected.tracking.campaign}</dd>
                  <dt>{selected.origin === "google" ? "Grupo de anúncios" : "Conjunto"}</dt>
                  <dd>{selected.tracking.adGroup}</dd>
                  <dt>Anúncio</dt>
                  <dd>{selected.tracking.ad}</dd>
                  <dt>Clique</dt>
                  <dd>{selected.tracking.clickAt ? dateTime(selected.tracking.clickAt) : "não informado pela plataforma"}</dd>
                  <dt>Cliques em anúncio</dt>
                  <dd>{selected.tracking.adClicks}</dd>
                  <dt>Primeiro contato</dt>
                  <dd>{dateTime(firstLeadMessage?.at ?? null)}</dd>
                </dl>
                <div className="conv-adtext">
                  <span>Texto do anúncio</span>
                  <p className={showFullAdText ? "" : "clamp"}>{selected.tracking.adText}</p>
                  <button type="button" className="conv-link" onClick={() => setShowFullAdText((v) => !v)}>
                    {showFullAdText ? "Ver menos" : "Ver texto completo"}
                  </button>
                </div>
              </>
            ) : (
              <p className="conv-hint">Não rastreada: a conversa não chegou por um anúncio identificado (sem ctwa_clid nem gclid).</p>
            )}
          </section>

          <section className="conv-card">
            <h3>Informações da conversa</h3>
            <dl className="conv-dl">
              <dt>Localização</dt>
              <dd>{selected.location}</dd>
              <dt>Primeira interação</dt>
              <dd>{dateTime(firstLeadMessage?.at ?? null)}</dd>
              <dt>Primeira resposta</dt>
              <dd>{dateTime(selected.firstResponseAt)}</dd>
              <dt>Tempo de 1ª resposta</dt>
              <dd>{firstLeadMessage ? duration(firstLeadMessage.at, selected.firstResponseAt) : "—"}</dd>
              <dt>Última interação</dt>
              <dd>{dateTime(lastMessage?.at ?? null)}</dd>
              <dt>Última mudança de etapa</dt>
              <dd>{dateTime(lastStageChange?.at ?? null)}</dd>
            </dl>
          </section>

          <p className="conv-demo-note">Dados de exemplo para aprovar o layout. Nada é salvo.</p>
        </aside>
      )}

      {stageModal && (
        <StageModal
          state={stageModal}
          origin={selected.origin}
          onChange={setStageModal}
          onCancel={() => setStageModal(null)}
          onConfirm={() => {
            const at = new Date(`${stageModal.date}T${stageModal.time}:00-03:00`).toISOString();
            applyStage(stageModal.stage, at, parseBrl(stageModal.value));
            setStageModal(null);
          }}
        />
      )}
    </section>
  );
}
