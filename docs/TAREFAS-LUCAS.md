# Tarefas pendentes dos pedidos do Lucas

Documento de tarefas do RastrackDash. Os pedidos do Lucas chegam pela Sofia com um código (A01, A02…). O que é **tela** já vai sendo feito na prévia, com dados de exemplo. O que depende de **conexão** (WhatsApp, Meta, Google, banco de dados) fica listado aqui para ser feito depois.

Legenda: ✅ feito na prévia · 🔌 precisa de conexão · ❓ precisa de resposta

---

## Aba Conversas (A01 a A07, 30/11/2026)

### O que já está na prévia ✅

- Item **Conversas** no menu, logo abaixo de Leads (A01).
- Três colunas, como na imagem de referência: lista, conversa e painel do lead (A02).
- **Lista de conversas:** busca e os filtros Tudo, Não lidas, **Meta Ads** e **Google Ads** (A03). Os grupos saíram (A09).
- **Etiqueta de origem** ao lado do nome: Meta Ads em azul, Google Ads em âmbar. Quem não tem origem rastreada fica sem etiqueta (A04).
- **Conversa no meio (A05):**
  - Cabeçalho com foto, nome, número, canal e etiqueta de origem.
  - Botões: adicionar ou remover tag, pesquisar na conversa, mais opções, abrir ou fechar o painel. O botão Pausar saiu (A09).
  - Histórico com separação por dia, mensagem citada, nota interna, nome do atendente e hora.
  - Caixa de escrita com "Responder" e "Nota interna".
  - Botão **Copiloto** (A09): abre uma sugestão de resposta e "Usar sugestão" a coloca na caixa de escrita. Na prévia a sugestão é fixa.
- **Painel do lead (A06):**
  - Identificação do lead.
  - Origem: plataforma, campanha, conjunto ou grupo de anúncios, anúncio, miniatura, "Ver anúncio", texto do anúncio, clique e primeiro contato.
  - Menu de etapa **Contato / Agendado / Compra**, cada uma com sua cor, e histórico de quem mudou e quando.
  - Tabela que liga cada etapa a um evento: Meta (Contact / InitiateCheckout / Purchase) e Google Ads. Mostra "enviado 1×" para indicar que não repete.
- **Valor da conversão (A10 a A12):** ao escolher **Agendado** ou **Compra**, abre a janela "Alterar etapa da jornada", igual à imagem. Ela traz:
  - A etapa.
  - O valor em R$, que é opcional: "Valor da consulta" no Agendado e "Valor da venda" na Compra.
  - A data e o horário, já preenchidos com o momento atual e editáveis.
  - O evento associado (InitiateCheckout ou Purchase, ou a conversão do Google).
  - Os botões Cancelar e Confirmar.
  Ao confirmar, o histórico mostra o valor. A etapa **Contato** muda direto, sem janela.
- **Informações da conversa (A07):** localização, primeira interação, primeira resposta, tempo de 1ª resposta, última interação e última mudança de etapa.

Na prévia, tudo isso funciona só na tela: nada é salvo e nenhuma mensagem ou evento sai de verdade.

### O que falta conectar 🔌

1. **Guardar as mensagens (base de tudo).** Hoje o sistema recebe os avisos do WhatsApp (Uazapi, WAHA, Cloud API) para descobrir de onde veio o lead, mas **não guarda o texto das conversas**. Para a aba mostrar as conversas reais é preciso:
   - Criar no banco uma tabela de mensagens: de quem, texto, mídia, hora e atendente.
   - Gravar as mensagens que chegam e as que a equipe envia (inclusive as enviadas pelo celular).
   - Avisar quem estiver com a tela aberta quando chegar mensagem nova.
   - Atenção: isso aumenta bastante o uso do banco e envolve dados pessoais (LGPD). É preciso definir por quanto tempo as conversas ficam guardadas.
2. **Responder pela tela.** O botão "Responder" precisa mandar a mensagem pelo provedor do WhatsApp ligado ao número (API de envio da Uazapi, WAHA ou Cloud API). A nota interna só precisa ser gravada.
3. **Foto de perfil e localização.** Buscar a foto pelo provedor do WhatsApp. A localização sai do DDD do número, ou do Meta quando houver.
4. **Google Ads (não existe hoje no sistema).** É uma integração nova:
   - Guardar o clique do Google (`gclid`/`gbraid`/`wbraid`) quando o lead chega pelo link do anúncio.
   - Conectar a conta do Google Ads (login com Google e o token de desenvolvedor da API).
   - Buscar os nomes de campanha, grupo de anúncios e anúncio.
   - Enviar as conversões (Contato, Agendamento e Compra) pela API do Google Ads, como "conversões offline".
5. **Etapas Contato, Agendado e Compra ligadas aos eventos.** O sistema já tem as etapas do funil (`FunnelStageConfiguration`), o CRM, as conversões manuais e a trava contra evento repetido do Meta. Falta:
   - Cadastrar essas três etapas com o mapeamento Contact / InitiateCheckout / Purchase.
   - Fazer o menu da aba Conversas usar o mesmo caminho do CRM.
   - Gravar o histórico de mudança de etapa com usuário, data e hora (tabela nova).
6. **Tempos de atendimento.** "Primeira resposta" e "tempo de 1ª resposta" dependem do item 1, porque é preciso saber quando o atendente respondeu.
7. **Lista de conversas.** Contagem de não lidas e busca por nome e número. Também depende do item 1. Conversas de grupo ficam de fora (A09).
8. **Copiloto (agente de IA, A09).** Um agente que lê a conversa e a origem do lead e sugere a resposta. Falta decidir:
   - Qual modelo de IA usar e quem paga o uso.
   - O que ele pode ler (só a conversa, ou também tabela de preços e procedimentos da clínica).
   - Se ele só sugere ou também responde sozinho.
   Depende do item 1 (mensagens guardadas) e do item 2 (envio pela tela).

---

## Integrações: WhatsApp por QR Code (A13 a A15, 30/11/2026)

### O que já está na prévia ✅

- Card novo **WhatsApp QR Code**, com o rótulo "Conexão via sessão", que aparece em primeiro lugar na aba WhatsApp de Integrações. As integrações que já existiam continuam lá.
- Ao clicar em **Conectar**, abre uma janela com:
  - nome da conexão;
  - QR Code;
  - instruções para o celular;
  - status ao vivo (Aguardando leitura com contagem de 60 s, Expirado, Conectando, Conectado);
  - botão **Gerar novo QR Code**.
- Na prévia o QR Code é só um desenho, e o botão "Simular leitura" mostra como fica a conexão.

### O que falta conectar 🔌

10. **Sessão real por QR Code.** Gerar o QR de verdade e acompanhar a conexão. O caminho mais curto é usar um provedor que o sistema já conhece:
    - **WAHA** (motor GoWS, já integrado e no seu próprio servidor) ou **Uazapi**, que criam a sessão e devolvem o QR.
    - O sistema chama a API do provedor para criar a instância e pegar o QR, que se renova a cada ~20 a 60 s.
    - O status chega pelo webhook ou por consulta, e ao conectar o número já fica ligado ao workspace.
    - Atenção: esse tipo de conexão (não oficial) pode levar a bloqueio do número pelo WhatsApp se houver envio em massa. Para atendimento normal é o que o mercado usa.
    - É preciso decidir onde a WAHA vai rodar: para produção, uma VPS.

---

## Aba Ranking (A16 a A23, 30/11/2026)

### O que já está na prévia ✅

- Item **Ranking** (ícone de troféu) no menu, entre Relatórios e Eventos Meta.
- **Filtros (A18):**
  - período com data inicial e final;
  - períodos rápidos: Hoje, Ontem, 7, 15 e 30 dias, Mês atual, Mês anterior e Personalizado;
  - Plataforma, Campanha, Status dos anúncios e Classificar por (leads, melhor CPL, agendamentos, vendas);
  - botão Atualizar.
  Tudo se atualiza ao mudar qualquer filtro.
- **Indicadores:** Leads, Agendamentos, Vendas, Valor das vendas, Investimento e ROAS, com a variação contra o período anterior.
- **Três rankings independentes (A18):** Campanhas, Conjuntos e Criativos.
  - Cada um tem a sua própria ordenação: clicar no título da coluna troca a métrica e a direção.
  - Medalha de ouro, prata e bronze para o 1º, 2º e 3º lugares.
  - Linha de total geral.
- **Modo ranking** (tabela, igual ao A23) e **Modo galeria** (cards com barra, igual ao A20 a A22).
- **Ranking dos leads (A24 a A26):** a lista "Agendamentos rastreados" (ícone de calendário, contador e subtítulo, como no exemplo do Lucas; o nome da campanha ao lado do subtítulo saiu no A27) fica sempre visível embaixo do ranking. Ela começa pelo 1º colocado e troca ao clicar em outra linha. Mostra nome, WhatsApp, primeiro contato, agendamento, etapa e valor, com o botão "Abrir conversa".

### O que falta conectar 🔌

11. **Dados reais do Ranking.**
    - Investimento, campanhas, conjuntos e anúncios: o sistema já guarda os do Meta (tabelas de insights por campanha e anúncio). Os do Google dependem do item 4.
    - Leads, agendamentos, vendas e valores: vêm do rastreamento e da etapa da jornada (itens 5 e 9).
    - É preciso uma consulta nova na API que junte as duas coisas por campanha, conjunto e criativo no período e devolva tudo já somado, mais um botão para abrir a lista de leads de cada linha.
    - A variação "vs. período anterior" exige rodar a mesma conta no período anterior de mesmo tamanho.

### Respostas do Lucas (A09, 30/11 17:18)

- **Pausar:** pode remover. Removido.
- **Copiloto:** será um agente de IA para ajudar no atendimento. O lugar dele já está na tela, e a ligação ficou no item 8.
- **Grupos:** não entram. Removidos.

9. **Valor da conversão (A10).** Gravar o valor, a data e o horário escolhidos e enviar junto com o evento:
   - Meta: `value` e `currency` com o `event_time` informado. A API do Meta só aceita eventos de até 7 dias atrás.
   - Google Ads: `conversion_value` e `conversion_date_time`.
   O sistema já tem campo de valor padrão por etapa (`FunnelStageConfiguration.defaultValueCents`), que pode servir de valor sugerido.

### Perguntas em aberto ❓

- **A15 veio cortado:** parou em "O c…", depois do item 2. Motivo: as legendas de imagem no WhatsApp têm limite de 1024 caracteres, e o resto do texto se perde. Pedido ao Lucas: mandar textos longos como mensagem separada, não como legenda da imagem.

- **A10 veio cortado:** a mensagem parou em "2. Comportamento de acordo c…". Na prévia ficou: Agendado e Compra abrem a janela, Contato não, e o valor é opcional. Falta o Lucas mandar o resto (item 2 em diante).

- **Respostas rápidas, Agendadas e Score:** aparecem na imagem, mas o Lucas só respondeu sobre o Copiloto. Por enquanto ficam de fora.
- **Google Ads:** qual conta será usada e quem tem acesso para liberar a API?
