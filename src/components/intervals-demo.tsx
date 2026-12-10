import { useState } from "react";
import { readApprovedWorkouts, type WorkbookWorkout } from "../lib/demo/workbook";
import { importWeek, previewWeek, type DemoWorkout } from "../lib/demo/intervals";

const button = "rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50";
const outline = "inline-block rounded-md border px-4 py-2 text-sm underline";

export function IntervalsDemo() {
  const [stage, setStage] = useState<"start" | "account" | "connected">("start");
  const [monday, setMonday] = useState("");
  const [updateHr, setUpdateHr] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [calendar, setCalendar] = useState<DemoWorkout[]>([]);
  const [maxHr, setMaxHr] = useState<number | null>(null);
  const [outcomes, setOutcomes] = useState<ReturnType<typeof importWeek>["outcomes"]>([]);
  const week = previewWeek(monday);
  const [uploaded, setUploaded] = useState<WorkbookWorkout[]>([]);
  const [uploadError, setUploadError] = useState("");
  const [fileName, setFileName] = useState("");

  async function loadWorkbook(file: File | undefined) {
    setUploaded([]);
    setUploadError("");
    setFileName("");
    if (!file) return;
    try {
      if (!file.name.toLowerCase().endsWith(".xlsx") || file.size > 2_000_000) {
        throw new Error("Selecione um arquivo .xlsx de até 2 MB.");
      }
      const workouts = readApprovedWorkouts(new Uint8Array(await file.arrayBuffer()));
      setUploaded(workouts);
      setFileName(file.name);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Não consegui abrir o Excel.");
    }
  }


  function importWorkouts() {
    if (!confirmed || !week.length) return;
    const result = importWeek(calendar, week);
    setCalendar(result.calendar);
    setOutcomes(result.outcomes);
    if (updateHr) setMaxHr(167);
    setConfirmed(false);
  }

  return (
    <section className="space-y-4 rounded-xl border bg-card p-6" aria-labelledby="intervals-heading">
      <div>
        <p className="text-sm font-semibold text-brand-red">Demonstração local</p>
        <h2 id="intervals-heading" className="text-xl font-semibold">Intervals.icu</h2>
        <p className="mt-1 text-sm">Experimente a importação de uma semana de corrida. O cadastro, a senha e a verificação reais ficam no Intervals.icu.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a className={outline} href="https://intervals.icu/signup" target="_blank" rel="noopener noreferrer">Criar conta grátis no Intervals.icu</a>
        <a className={outline} href="https://intervals.icu/login" target="_blank" rel="noopener noreferrer">Já tenho conta</a>
      </div>
      <div className="space-y-2 rounded-md border p-3">
        <h3 className="font-semibold">Planilha aprovada no ChatGPT</h3>
        <label className="block text-sm" htmlFor="approved-workbook">Selecionar planilha Excel (.xlsx)</label>
        <input id="approved-workbook" className="block w-full text-sm" type="file" accept=".xlsx"
          onChange={(event) => void loadWorkbook(event.currentTarget.files?.[0])} />
        <p className="text-sm">O arquivo é lido neste navegador.</p>
        {uploadError && <p role="alert" className="text-sm text-brand-red">{uploadError}</p>}
        {uploaded.length > 0 && <div className="space-y-2">
          <p role="status">{fileName} · {uploaded.length} corridas reconhecidas.</p>
          <details className="text-sm">
            <summary>Ver sessões reconhecidas</summary>
            <ul className="mt-2 space-y-2">
              {uploaded.map((workout) => <li key={`${workout.week}-${workout.day}`}>
                <strong>Semana {workout.week} · {["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"][workout.day]} · {workout.minutes} min</strong>
                <p className="whitespace-pre-line">{workout.description}</p>
              </li>)}
            </ul>
          </details>
          <p className="text-sm">A conexão com o calendário real do Intervals.icu está pendente.</p>
        </div>}
      </div>
      {stage === "start" && <button className={button} onClick={() => setStage("account")}>Simular criação de conta</button>}
      {stage === "account" && <div className="space-y-2">
        <p role="status">Conta de demonstração criada.</p>
        <button className={button} onClick={() => setStage("connected")}>Simular conexão</button>
      </div>}
      {stage === "connected" && (
        <div className="space-y-4">
          <p role="status">Conexão simulada. Nenhum dado é enviado ao Intervals.icu.</p>
          <div>
            <label className="block text-sm font-medium" htmlFor="intervals-monday">Segunda-feira da semana de treino</label>
            <input className="mt-1 rounded-md border bg-background p-2" id="intervals-monday" type="date" value={monday}
              onChange={(event) => { setMonday(event.target.value); setConfirmed(false); setOutcomes([]); }} />
            {monday && !week.length && <p role="alert" className="text-sm text-brand-red">Escolha uma segunda-feira válida.</p>}
          </div>
          {week.length > 0 && <div className="space-y-3">
            <h3 className="font-semibold">Prévia das corridas</h3>
            {week.map((workout) => <details key={workout.id} className="rounded-md border p-3">
              <summary>{workout.date.split("-").reverse().join("/")} · {workout.title} · {workout.minutes} min</summary>
              <pre className="mt-2 whitespace-pre-wrap text-xs">{workout.steps.join("\n")}</pre>
            </details>)}
            <label className="flex gap-2 text-sm">
              <input type="checkbox" checked={updateHr} onChange={(event) => { setUpdateHr(event.target.checked); setConfirmed(false); }} />
              Atualizar a FCmáx de corrida para 167 bpm na configuração simulada
            </label>
            <label className="flex gap-2 text-sm">
              <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
              Conferi as datas e as configurações da importação
            </label>
            <button className={button} disabled={!confirmed} onClick={importWorkouts}>Importar no calendário de demonstração</button>
          </div>}
          {outcomes.length > 0 && <ul className="space-y-1 text-sm" aria-live="polite">
            {outcomes.map(({ workout, added }) => <li key={workout.id}>{workout.title} · {added ? "Importado" : "Já estava no calendário"}</li>)}
          </ul>}
          <div className="rounded-md bg-muted p-3 text-sm">
            <h3 className="font-semibold">Calendário de demonstração</h3>
            <p>FCmáx de corrida: {maxHr === null ? "configuração original" : `${maxHr} bpm`}</p>
            <ul className="mt-2 space-y-1">
              {calendar.map((workout) => <li key={workout.id}>{workout.date.split("-").reverse().join("/")} · {workout.title} · {workout.minutes} min</li>)}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
