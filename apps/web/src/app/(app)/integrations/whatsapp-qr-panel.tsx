"use client";

// A15 (Lucas, 30/11/2026): janela "Conectar" do card WhatsApp QR Code.
// Prévia visual: o QR Code é desenhado aqui e o status é simulado. A sessão real
// (gerar o QR pelo provedor e acompanhar a conexão) está em docs/TAREFAS-LUCAS.md.

import { CheckCircle2, Loader2, QrCode, RefreshCw, Smartphone, TimerOff } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const QR_LIFETIME_SECONDS = 60;
const SIZE = 29;

type Status = "waiting" | "expired" | "connecting" | "connected";

/** Desenho de QR Code de mentira (mesma aparência de um real), mudando a cada novo código. */
function fakeQrCells(seed: number): boolean[] {
  let x = seed * 2654435761 || 1;
  const rand = () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 1000) / 1000;
  };
  const cells = Array.from({ length: SIZE * SIZE }, () => rand() > 0.52);
  const finder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[(r0 + r) * SIZE + c0 + c] = edge || core;
      }
    for (let i = -1; i <= 7; i++)
      for (const [r, c] of [
        [r0 - 1, c0 + i],
        [r0 + 7, c0 + i],
        [r0 + i, c0 - 1],
        [r0 + i, c0 + 7],
      ])
        if (r >= 0 && c >= 0 && r < SIZE && c < SIZE) cells[r * SIZE + c] = false;
  };
  finder(0, 0);
  finder(0, SIZE - 7);
  finder(SIZE - 7, 0);
  return cells;
}

const statusCopy: Record<Status, { label: string; detail: string }> = {
  waiting: { label: "Aguardando simulação", detail: "Use o botão Simular leitura para testar o fluxo." },
  expired: { label: "QR Code expirado", detail: "Gere um novo código para continuar." },
  connecting: { label: "Conectando…", detail: "Simulando a sincronização da sessão." },
  connected: { label: "Conexão simulada", detail: "A demonstração foi concluída." },
};

export function WhatsappQrPanel() {
  const [name, setName] = useState("");
  const [seed, setSeed] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(QR_LIFETIME_SECONDS);
  const [status, setStatus] = useState<Status>("waiting");
  const cells = useMemo(() => fakeQrCells(seed), [seed]);

  useEffect(() => {
    if (status !== "waiting") return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setStatus("expired");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status, seed]);

  useEffect(() => {
    if (status !== "connecting") return;
    const t = setTimeout(() => setStatus("connected"), 2200);
    return () => clearTimeout(t);
  }, [status]);

  const newQr = () => {
    setSeed((s) => s + 1);
    setSecondsLeft(QR_LIFETIME_SECONDS);
    setStatus("waiting");
  };

  const showQr = status === "waiting" || status === "expired";

  return (
    <div className="wqr">
      <p className="wqr-note"><strong>Prévia.</strong> O código é ilustrativo e nenhum número de WhatsApp é conectado.</p>
      <label className="wqr-field">
        <span>Nome da conexão</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Clínica Exemplo – Recepção"
          maxLength={60}
        />
        <small>Só para identificar o número dentro do sistema.</small>
      </label>

      <div className="wqr-body">
        <div className={`wqr-code${status === "expired" ? " expired" : ""}`}>
          {showQr ? (
            <svg viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`} role="img" aria-label="QR Code de conexão (exemplo)">
              <rect x={-2} y={-2} width={SIZE + 4} height={SIZE + 4} fill="#fff" />
              {cells.map((on, i) =>
                on ? <rect key={i} x={i % SIZE} y={Math.floor(i / SIZE)} width={1.02} height={1.02} fill="#0b1411" /> : null,
              )}
            </svg>
          ) : status === "connecting" ? (
            <Loader2 className="wqr-spin" size={56} />
          ) : (
            <CheckCircle2 size={64} className="wqr-ok" />
          )}
          {status === "expired" && (
            <button type="button" className="wqr-overlay" onClick={newQr}>
              <TimerOff size={22} />
              Código expirado
              <span>Clique para gerar outro</span>
            </button>
          )}
        </div>

        <div className="wqr-side">
          <div className={`wqr-status wqr-status-${status}`} role="status" aria-live="polite">
            <span className="wqr-dot" />
            <div>
              <strong>{statusCopy[status].label}</strong>
              <span>{statusCopy[status].detail}</span>
            </div>
            {status === "waiting" && <em>{secondsLeft}s</em>}
          </div>

          <ol className="wqr-steps">
            <li>
              <Smartphone size={14} /> Abra o <strong>WhatsApp</strong> no celular do cliente.
            </li>
            <li>
              Toque em <strong>Mais opções (⋮)</strong> ou <strong>Configurações</strong> e depois em{" "}
              <strong>Dispositivos conectados</strong>.
            </li>
            <li>
              Toque em <strong>Conectar um dispositivo</strong>.
            </li>
            <li>
              <QrCode size={14} /> Na conexão real, aponte a câmera para o código exibido pelo provedor.
            </li>
          </ol>

          <div className="wqr-actions">
            <button type="button" className="wqr-btn" onClick={newQr}>
              <RefreshCw size={14} /> Gerar novo QR de exemplo
            </button>
            {status === "waiting" && (
              <button type="button" className="wqr-btn ghost" onClick={() => setStatus("connecting")}>
                Simular leitura (prévia)
              </button>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
