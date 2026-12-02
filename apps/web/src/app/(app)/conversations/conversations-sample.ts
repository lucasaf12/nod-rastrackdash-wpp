// Dados de exemplo da aba Conversas (pedidos A01–A07 do Lucas, 30/11/2026).
// Tudo aqui é inventado: serve para aprovar o layout antes de ligar a tela aos dados reais
// (lista de pendências em docs/TAREFAS-LUCAS.md).

export type LeadOrigin = "meta" | "google" | "organic";
export type LeadStage = "contato" | "agendado" | "compra";
export type ChatKind = "private" | "group";

export type ChatMessage = {
  id: string;
  from: "lead" | "agent" | "note";
  text: string;
  at: string; // ISO
  agent?: string;
  quoted?: string;
};

export type StageChange = {
  stage: LeadStage;
  at: string;
  by: string;
  valueCents?: number | null;
};

export type Conversation = {
  id: string;
  name: string;
  phone: string;
  initials: string;
  avatarHue: number;
  kind: ChatKind;
  channel: string;
  origin: LeadOrigin;
  unread: number;
  listTime: string;
  tags: string[];
  location: string;
  stage: LeadStage;
  stageHistory: StageChange[];
  tracking: {
    campaign: string;
    adGroup: string;
    ad: string;
    adText: string;
    clickAt: string | null;
    adClicks: number;
    network?: string;
  } | null;
  firstResponseAt: string | null;
  messages: ChatMessage[];
};

export const stageOptions: {
  id: LeadStage;
  label: string;
  metaEvent: string;
  googleAction: string;
}[] = [
  { id: "contato", label: "Contato", metaEvent: "Contact", googleAction: "Contato (WhatsApp)" },
  { id: "agendado", label: "Agendado", metaEvent: "InitiateCheckout", googleAction: "Agendamento" },
  { id: "compra", label: "Compra", metaEvent: "Purchase", googleAction: "Compra" },
];

export const originLabel: Record<LeadOrigin, string> = {
  meta: "Meta Ads",
  google: "Google Ads",
  organic: "Não rastreada",
};

const D = (day: number, time: string) => `2026-11-${String(day).padStart(2, "0")}T${time}:00-03:00`;

export const sampleConversations: Conversation[] = [
  {
    id: "c1",
    name: "Lead Exemplo 1",
    phone: "+55 00 00000-0001",
    initials: "AM",
    avatarHue: 152,
    kind: "private",
    channel: "Clínica Exemplo · +55 00 00000-0002",
    origin: "meta",
    unread: 0,
    listTime: "2 h",
    tags: ["Bioestimulador"],
    location: "Vitória, ES",
    stage: "contato",
    stageHistory: [{ stage: "contato", at: D(30, "11:34"), by: "Sistema (1ª mensagem)" }],
    tracking: {
      campaign: "[MSG]_Bioestimulador_Black_10/11",
      adGroup: "Aberto_Mulheres_30-55_Vitória",
      ad: "Bioestimulador_Black02",
      adText:
        "Bioestimulador de Colágeno: estímulo natural para uma pele mais firme e jovem. O bioestimulador de colágeno ativa a produção natural da pele, com resultado progressivo e sem aspecto artificial. Fale com a nossa equipe e agende a sua avaliação.",
      clickAt: D(30, "11:33"),
      adClicks: 1,
      network: "Instagram",
    },
    firstResponseAt: D(30, "11:41"),
    messages: [
      { id: "m1", from: "lead", text: "Olá! Tenho interesse no Bioestimulador de Colágeno", at: D(30, "11:34") },
      {
        id: "m2",
        from: "agent",
        agent: "Atendente",
        text: "Olá, Cliente. Bom dia! Seja muito bem-vinda à Clínica Exemplo, me chamo Atendente e vou realizar seu atendimento. 😊",
        at: D(30, "11:41"),
      },
      {
        id: "m3",
        from: "agent",
        agent: "Atendente",
        quoted: "Olá! Tenho interesse no Bioestimulador de Colágeno",
        text: "Maravilha! Você já realizou algum procedimento estético antes ou seria a primeira vez?",
        at: D(30, "11:42"),
      },
      { id: "m4", from: "lead", text: "Seria a primeira vez. Quanto fica?", at: D(30, "11:50") },
      {
        id: "m5",
        from: "note",
        agent: "Atendente",
        text: "Lead veio do criativo Black02. Mandar a tabela da Black Friday.",
        at: D(30, "11:52"),
      },
      {
        id: "m6",
        from: "agent",
        agent: "Atendente",
        text: "Maravilha! Você já realizou o primeiro passo, que é conhecer o tratamento. O valor depende da avaliação, mas nesta semana a avaliação é gratuita. Posso ver um horário para você?",
        at: D(30, "11:55"),
      },
    ],
  },
  {
    id: "c2",
    name: "Lead Exemplo 2",
    phone: "+55 00 00000-0003",
    initials: "RF",
    avatarHue: 205,
    kind: "private",
    channel: "Clínica Exemplo · +55 00 00000-0002",
    origin: "google",
    unread: 2,
    listTime: "2 h",
    tags: [],
    location: "São Paulo, SP",
    stage: "agendado",
    stageHistory: [
      { stage: "contato", at: D(29, "16:02"), by: "Sistema (1ª mensagem)" },
      { stage: "agendado", at: D(30, "10:15"), by: "Atendente" },
    ],
    tracking: {
      campaign: "Pesquisa | Preenchimento Labial | SP",
      adGroup: "Preenchimento labial preço",
      ad: "RSA – Lábios naturais",
      adText: "Preenchimento Labial Natural | Avaliação Gratuita | Agende pelo WhatsApp. Profissionais especializados e resultado harmônico.",
      clickAt: D(29, "16:01"),
      adClicks: 2,
      network: "Pesquisa Google",
    },
    firstResponseAt: D(29, "16:09"),
    messages: [
      { id: "m1", from: "lead", text: "Oi, vi o anúncio no Google. Vocês fazem preenchimento labial?", at: D(29, "16:02") },
      { id: "m2", from: "agent", agent: "Atendente", text: "Oi, Cliente! Fazemos sim 💋 Quer agendar uma avaliação gratuita?", at: D(29, "16:09") },
      { id: "m3", from: "lead", text: "Quero sim, pode ser amanhã de manhã?", at: D(29, "16:20") },
      { id: "m4", from: "agent", agent: "Atendente", text: "Perfeito! Ficou agendado para amanhã, 30/11, às 10h. Te mando a localização 📍", at: D(29, "16:25") },
      { id: "m5", from: "lead", text: "Maravilha! Você já realizou o agendamento, obrigada 🙏", at: D(30, "09:10") },
      { id: "m6", from: "lead", text: "Estou chegando!", at: D(30, "09:58") },
    ],
  },
  {
    id: "c3",
    name: "Lead Exemplo 3",
    phone: "+55 00 00000-0004",
    initials: "LO",
    avatarHue: 32,
    kind: "private",
    channel: "Clínica Exemplo · +55 00 00000-0002",
    origin: "meta",
    unread: 0,
    listTime: "2 h",
    tags: ["Black Friday"],
    location: "Rio de Janeiro, RJ",
    stage: "compra",
    stageHistory: [
      { stage: "contato", at: D(27, "19:44"), by: "Sistema (1ª mensagem)" },
      { stage: "agendado", at: D(28, "09:30"), by: "Atendente" },
      { stage: "compra", at: D(30, "11:20"), by: "Atendente" },
    ],
    tracking: {
      campaign: "[MSG]_Black_Labial_05/11",
      adGroup: "Aberto_Publico_Exemplo",
      ad: "Labial_Black03",
      adText: "Lábios mais volumosos, definidos e harmônicos, sem perder a sua naturalidade! O preenchimento labial é um dos procedimentos mais procurados da clínica.",
      clickAt: D(27, "19:43"),
      adClicks: 1,
      network: "Facebook",
    },
    firstResponseAt: D(27, "19:58"),
    messages: [
      { id: "m1", from: "lead", text: "Boa noite! Quero saber da promoção de Black Friday do labial", at: D(27, "19:44") },
      { id: "m2", from: "agent", agent: "Atendente", text: "Boa noite, Cliente! A condição de Black vai até domingo. Quer agendar?", at: D(27, "19:58") },
      { id: "m3", from: "lead", text: "Fechado! Fiz o procedimento hoje e amei ❤️", at: D(30, "11:18") },
      { id: "m4", from: "agent", agent: "Atendente", text: "Para aproveitar esse preço, a segunda sessão também tem desconto até sexta 😉", at: D(30, "11:22") },
    ],
  },
  {
    id: "c4",
    name: "Lead Exemplo 4",
    phone: "+55 00 00000-0005",
    initials: "DS",
    avatarHue: 280,
    kind: "private",
    channel: "Clínica Exemplo · +55 00 00000-0002",
    origin: "organic",
    unread: 1,
    listTime: "9 h",
    tags: [],
    location: "Vila Velha, ES",
    stage: "contato",
    stageHistory: [{ stage: "contato", at: D(30, "05:12"), by: "Sistema (1ª mensagem)" }],
    tracking: null,
    firstResponseAt: null,
    messages: [{ id: "m1", from: "lead", text: "🎥 Vídeo", at: D(30, "05:12") }],
  },
  {
    id: "c5",
    name: "Lead Exemplo 5",
    phone: "+55 00 00000-0006",
    initials: "KV",
    avatarHue: 340,
    kind: "private",
    channel: "Clínica Exemplo · +55 00 00000-0002",
    origin: "google",
    unread: 0,
    listTime: "14 h",
    tags: ["Retorno"],
    location: "Belo Horizonte, MG",
    stage: "contato",
    stageHistory: [{ stage: "contato", at: D(29, "21:30"), by: "Sistema (1ª mensagem)" }],
    tracking: {
      campaign: "PMax | Harmonização Facial",
      adGroup: "Grupo de recursos – Harmonização",
      ad: "PMax – Vídeo Harmonização",
      adText: "Harmonização facial com naturalidade. Avaliação gratuita, fale com a equipe pelo WhatsApp.",
      clickAt: null,
      adClicks: 1,
      network: "YouTube",
    },
    firstResponseAt: D(29, "21:31"),
    messages: [
      { id: "m1", from: "lead", text: "Oi! Queria valores da harmonização", at: D(29, "21:30") },
      { id: "m2", from: "agent", agent: "Atendente", text: "Boa noite! 🙏 Amanhã cedo te passo tudo certinho.", at: D(29, "21:31") },
    ],
  },
  {
    id: "c6",
    name: "Lead Exemplo 6",
    phone: "+55 00 00000-0007",
    initials: "FM",
    avatarHue: 48,
    kind: "private",
    channel: "Clínica Exemplo · +55 00 00000-0002",
    origin: "meta",
    unread: 0,
    listTime: "15 h",
    tags: [],
    location: "Serra, ES",
    stage: "agendado",
    stageHistory: [
      { stage: "contato", at: D(29, "18:40"), by: "Sistema (1ª mensagem)" },
      { stage: "agendado", at: D(29, "19:05"), by: "Atendente" },
    ],
    tracking: {
      campaign: "[MSG]_Botox_Novembro",
      adGroup: "Lookalike_Compradoras_1%",
      ad: "Botox_Reels_01",
      adText: "Toxina botulínica com aplicação personalizada. Expressão leve e natural. Agende sua avaliação pelo WhatsApp.",
      clickAt: D(29, "18:39"),
      adClicks: 3,
      network: "Instagram",
    },
    firstResponseAt: D(29, "18:52"),
    messages: [
      { id: "m1", from: "lead", text: "Oi, vim pelo Instagram, queria fazer botox", at: D(29, "18:40") },
      { id: "m2", from: "agent", agent: "Atendente", text: "Oi, Cliente! Vou te enviar o formulário de pré-avaliação 📝", at: D(29, "18:52") },
      { id: "m3", from: "agent", agent: "Atendente", text: "Cliente, envio o formulário de pré-avaliação: preencha e já deixo o seu horário reservado.", at: D(29, "19:05") },
    ],
  },
  {
    id: "c8",
    name: "Lead Exemplo 7",
    phone: "+55 00 00000-0008",
    initials: "RM",
    avatarHue: 10,
    kind: "private",
    channel: "Clínica Exemplo · +55 00 00000-0002",
    origin: "meta",
    unread: 0,
    listTime: "1 d",
    tags: ["Cliente fiel"],
    location: "Vitória, ES",
    stage: "compra",
    stageHistory: [
      { stage: "contato", at: D(22, "11:29"), by: "Sistema (1ª mensagem)" },
      { stage: "agendado", at: D(22, "14:00"), by: "Atendente" },
      { stage: "compra", at: D(28, "17:30"), by: "Atendente" },
    ],
    tracking: {
      campaign: "[MSG]_Black_Labial_05/11",
      adGroup: "Aberto_Publico_Exemplo",
      ad: "Labial_Black03",
      adText: "Lábios mais volumosos, definidos e harmônicos, sem perder a sua naturalidade!",
      clickAt: D(22, "11:29"),
      adClicks: 1,
      network: "Instagram",
    },
    firstResponseAt: D(22, "11:36"),
    messages: [
      {
        id: "m1",
        from: "agent",
        agent: "Atendente",
        text: "Evite tocar, massagear ou pressionar os lábios. Não utilize maquiagem na região nas primeiras 24 horas. Mantenha-se hidratada e siga as orientações de cuidados indicadas pela profissional.",
        at: D(28, "17:36"),
      },
      { id: "m2", from: "lead", text: "Obrigada pelo cuidado! Ganhou uma cliente eterna kkkk", at: D(28, "18:33") },
      {
        id: "m3",
        from: "agent",
        agent: "Atendente",
        text: "Que alegria ler isso, Cliente. Muito obrigada pelo carinho e pela confiança! 💚",
        at: D(28, "19:00"),
      },
    ],
  },
];
