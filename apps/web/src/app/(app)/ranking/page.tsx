import { RankingWorkspace } from "./ranking-workspace";

export const metadata = { title: "Ranking" };

export default function RankingPage() {
  return (
    <>
      <p className="muted">
        <strong>Prévia · Dados de exemplo.</strong> Esta tela usa resultados de exemplo. Os números do seu cliente continuam disponíveis em Relatórios.
      </p>
      <RankingWorkspace />
    </>
  );
}
