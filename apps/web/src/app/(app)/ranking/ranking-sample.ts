// Dados de exemplo da aba Ranking (pedidos A16–A23 do Lucas, 30/11/2026).
// Números inventados, na base "últimos 30 dias"; os outros períodos são proporcionais.
// A ligação com os dados reais está em docs/TAREFAS-LUCAS.md.

export type Platform = "meta" | "google";
export type Level = "campaigns" | "adsets" | "ads";

export type RankRow = {
  id: string;
  name: string;
  platform: Platform;
  active: boolean;
  campaignId: string;
  campaign: string;
  adset?: string;
  spend: number; // R$
  leads: number;
  schedules: number;
  sales: number;
  revenue: number; // R$
};

export type RankLead = {
  name: string;
  initials: string;
  hue: number;
  phone: string;
  firstContact: string;
  schedule: string;
  stage: "agendado" | "compra";
  value: number;
};

const C = {
  c1: "[MSG] Teste de criativos - 13/03",
  c2: "[MSG] Remarketing - 19/06",
  c3: "[MSG] Teste de criativos - 14/08",
  c4: "[SEARCH] Captação - Procedimentos",
  c5: "[MSG] Institucional - Marca",
};

export const campaigns: RankRow[] = [
  { id: "c1", name: C.c1, platform: "meta", active: true, campaignId: "c1", campaign: C.c1, spend: 4980, leads: 162, schedules: 24, sales: 9, revenue: 27000 },
  { id: "c2", name: C.c2, platform: "meta", active: true, campaignId: "c2", campaign: C.c2, spend: 3120, leads: 98, schedules: 17, sales: 7, revenue: 21000 },
  { id: "c3", name: C.c3, platform: "meta", active: true, campaignId: "c3", campaign: C.c3, spend: 2640, leads: 71, schedules: 13, sales: 5, revenue: 15000 },
  { id: "c4", name: C.c4, platform: "google", active: true, campaignId: "c4", campaign: C.c4, spend: 1870, leads: 48, schedules: 8, sales: 3, revenue: 9000 },
  { id: "c5", name: C.c5, platform: "meta", active: false, campaignId: "c5", campaign: C.c5, spend: 810, leads: 26, schedules: 6, sales: 0, revenue: 0 },
];

export const adsets: RankRow[] = [
  { id: "s1", name: "All05 - Público aberto", platform: "meta", active: true, campaignId: "c1", campaign: C.c1, spend: 2890, leads: 96, schedules: 15, sales: 6, revenue: 18000 },
  { id: "s2", name: "LAL 1% - Compradoras", platform: "meta", active: true, campaignId: "c1", campaign: C.c1, spend: 2090, leads: 66, schedules: 9, sales: 3, revenue: 9000 },
  { id: "s3", name: "R06 - Seguidores", platform: "meta", active: true, campaignId: "c2", campaign: C.c2, spend: 1980, leads: 61, schedules: 11, sales: 5, revenue: 15000 },
  { id: "s4", name: "R03 - Envolvimento 90d", platform: "meta", active: true, campaignId: "c2", campaign: C.c2, spend: 1140, leads: 37, schedules: 6, sales: 2, revenue: 6000 },
  { id: "s5", name: "Interesses - Estética", platform: "meta", active: true, campaignId: "c3", campaign: C.c3, spend: 2640, leads: 71, schedules: 13, sales: 5, revenue: 15000 },
  { id: "s6", name: "Procedimentos - Frase exata", platform: "google", active: true, campaignId: "c4", campaign: C.c4, spend: 1870, leads: 48, schedules: 8, sales: 3, revenue: 9000 },
  { id: "s7", name: "Marca - Aberto", platform: "meta", active: false, campaignId: "c5", campaign: C.c5, spend: 810, leads: 26, schedules: 6, sales: 0, revenue: 0 },
];

export const ads: RankRow[] = [
  { id: "a1", name: "V07 - Antes e depois", platform: "meta", active: true, campaignId: "c1", campaign: C.c1, adset: "All05 - Público aberto", spend: 1650, leads: 58, schedules: 9, sales: 4, revenue: 12000 },
  { id: "a2", name: "V04 - Depoimento real", platform: "meta", active: true, campaignId: "c1", campaign: C.c1, adset: "LAL 1% - Compradoras", spend: 1240, leads: 41, schedules: 7, sales: 3, revenue: 9000 },
  { id: "a3", name: "V11 - Storytelling", platform: "meta", active: true, campaignId: "c1", campaign: C.c1, adset: "All05 - Público aberto", spend: 240, leads: 22, schedules: 5, sales: 2, revenue: 6000 },
  { id: "a4", name: "V02 - Dúvidas frequentes", platform: "meta", active: true, campaignId: "c2", campaign: C.c2, adset: "R06 - Seguidores", spend: 180, leads: 15, schedules: 3, sales: 1, revenue: 3000 },
  { id: "a5", name: "V08 - Como funciona", platform: "meta", active: true, campaignId: "c2", campaign: C.c2, adset: "R06 - Seguidores", spend: 160, leads: 12, schedules: 2, sales: 1, revenue: 3000 },
  { id: "a6", name: "V03 - Oferta Black", platform: "meta", active: true, campaignId: "c3", campaign: C.c3, adset: "Interesses - Estética", spend: 1480, leads: 44, schedules: 8, sales: 3, revenue: 9000 },
  { id: "a7", name: "RSA - Procedimentos estéticos", platform: "google", active: true, campaignId: "c4", campaign: C.c4, adset: "Procedimentos - Frase exata", spend: 1870, leads: 48, schedules: 8, sales: 3, revenue: 9000 },
  { id: "a8", name: "V01 - Marca institucional", platform: "meta", active: false, campaignId: "c5", campaign: C.c5, adset: "Marca - Aberto", spend: 810, leads: 26, schedules: 6, sales: 0, revenue: 0 },
];

const L = (
  name: string,
  initials: string,
  hue: number,
  phone: string,
  firstContact: string,
  schedule: string,
  stage: RankLead["stage"],
  value: number,
): RankLead => ({ name, initials, hue, phone, firstContact, schedule, stage, value });

const pool: RankLead[] = [
  L("Lead Exemplo 1", "AM", 152, "+55 00 00000-0001", "13/11/2026 às 10:24", "14/11/2026 às 15:30", "agendado", 500),
  L("Lead Exemplo 8", "RO", 205, "+55 00 00000-0009", "13/11/2026 às 11:07", "14/11/2026 às 16:00", "compra", 5000),
  L("Lead Exemplo 9", "JC", 32, "+55 00 00000-0010", "13/11/2026 às 14:20", "15/11/2026 às 09:00", "agendado", 500),
  L("Lead Exemplo 2", "RF", 280, "+55 00 00000-0003", "16/11/2026 às 09:41", "17/11/2026 às 10:00", "compra", 3000),
  L("Lead Exemplo 3", "LO", 340, "+55 00 00000-0004", "18/11/2026 às 19:44", "19/11/2026 às 14:30", "compra", 3000),
  L("Lead Exemplo 5", "KV", 48, "+55 00 00000-0006", "20/11/2026 às 21:30", "22/11/2026 às 11:00", "agendado", 500),
  L("Lead Exemplo 6", "FM", 10, "+55 00 00000-0007", "22/11/2026 às 18:40", "23/11/2026 às 15:00", "agendado", 500),
  L("Lead Exemplo 7", "RM", 170, "+55 00 00000-0008", "22/11/2026 às 11:29", "24/11/2026 às 10:30", "compra", 6000),
];

/** Leads de exemplo que agendaram ou compraram a partir de uma linha do ranking. */
export function leadsFor(row: RankRow): RankLead[] {
  const n = Math.min(row.schedules, 3 + (row.id.charCodeAt(1) % 4));
  const start = row.id.charCodeAt(1) % pool.length;
  return Array.from({ length: n }, (_, i) => pool[(start + i) % pool.length]);
}

export const quickPeriods = [
  { id: "today", label: "Hoje", days: 1 },
  { id: "yesterday", label: "Ontem", days: 1 },
  { id: "7d", label: "Últimos 7 dias", days: 7 },
  { id: "15d", label: "Últimos 15 dias", days: 15 },
  { id: "30d", label: "Últimos 30 dias", days: 30 },
  { id: "month", label: "Mês atual", days: 30 },
  { id: "prev", label: "Mês anterior", days: 31 },
] as const;
