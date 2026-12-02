import { ConversationsWorkspace } from "./conversations-workspace";

export const metadata = { title: "Conversas" };

export default function ConversationsPage() {
  return (
    <>
      <p className="muted">
        <strong>Prévia · Dados de exemplo.</strong> Esta tela usa conversas de exemplo. Mensagens, notas e mudanças de etapa ficam apenas nesta demonstração.
      </p>
      <ConversationsWorkspace />
    </>
  );
}
