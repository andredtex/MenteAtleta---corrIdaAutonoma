import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { IntervalsDemo } from "../components/intervals-demo";
import {
  consumeLink, initialState, isDemoEmail, requestLink, sessionAccess, signOut,
  simulateApproval, simulateRefund, type DemoState,
} from "../lib/demo/engine";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "corrIda Autônoma | Piloto — Mente Atleta" },
      { name: "description", content: "Portal piloto de acesso da corrIda Autônoma (demonstração local)." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "corrIda Autônoma | Piloto" },
      { property: "og:description", content: "Portal piloto de acesso — demonstração local." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Portal,
});

const CHATGPT_URL = "https://chatgpt.com/plugins/plugin_c636acc042988191a0cb66de85b79901";
const KEY = "demo:corrida-autonoma:v1";
const newToken = () => `demo-${crypto.randomUUID()}`;

function Portal() {
  const [s, setS] = useState<DemoState>(initialState);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState<{ kind: "info" | "erro" | "ok"; text: string } | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) setS(JSON.parse(raw) as DemoState);
  }, []);
  const save = (n: DemoState) => { setS(n); localStorage.setItem(KEY, JSON.stringify(n)); };

  const e = email.trim().toLowerCase();
  const access = sessionAccess(s);
  const status = s.purchases[e];

  const guard = () => {
    if (!isDemoEmail(e)) { setNotice({ kind: "erro", text: "Piloto aceita apenas e-mails sintéticos terminados em @example.test." }); return false; }
    return true;
  };
  const onRequest = () => {
    if (!guard()) return;
    const r = requestLink(s, e, Date.now(), newToken());
    save(r.state);
    setNotice(r.outcome === "enviado"
      ? { kind: "ok", text: "Enviamos um link de acesso (simulado) para a caixa de entrada abaixo. Válido por 15 minutos, uso único." }
      : r.outcome === "aguardando"
        ? { kind: "info", text: "Aguardando pagamento: assim que a compra for aprovada, solicite o link novamente." }
        : { kind: "erro", text: "Acesso revogado para este e-mail. Fale com o suporte." });
  };
  const onConsume = (token: string) => {
    const r = consumeLink(s, token, Date.now());
    save(r.state);
    const msg: Record<string, string> = {
      ok: "Link aceito. Sessão de demonstração ativa.",
      usado: "Este link já foi utilizado e não pode ser reutilizado.",
      expirado: "Este link expirou. Solicite um novo.",
      invalido: "Link inválido.",
      "sem-acesso": "Link recusado: não há compra aprovada.",
    };
    setNotice({ kind: r.outcome === "ok" ? "ok" : "erro", text: msg[r.outcome] ?? "" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="bg-brand-red px-4 py-2 text-center text-sm font-semibold text-primary-foreground" role="status">
        DEMONSTRAÇÃO LOCAL NO NAVEGADOR — dados sintéticos, nenhum acesso real, nenhum e-mail enviado
      </div>
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <p className="text-sm uppercase tracking-widest opacity-80">Mente Atleta</p>
          <h1 className="text-3xl font-bold">corrIda Autônoma <span className="text-brand-red-soft">| Piloto</span></h1>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <section className="space-y-6">
          {access === "sem-sessao" && (
            <div className="rounded-xl border bg-card p-6 shadow-sm">
              <h2 className="text-xl font-semibold">Entrar com o e-mail da compra</h2>
              <p className="mt-1 text-sm text-muted-foreground">Enviaremos um link de acesso de uso único.</p>
              <label htmlFor="email" className="mt-4 block text-sm font-medium">E-mail da compra</label>
              <input id="email" type="email" value={email} onChange={(ev) => setEmail(ev.target.value)}
                placeholder="atleta@example.test"
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 focus-visible:outline-2 focus-visible:outline-ring" />
              <button onClick={onRequest} className="mt-4 w-full rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground hover:bg-primary/90">
                Enviar link de acesso
              </button>
              {status && <p className="mt-3 text-sm" data-testid="status">Status da compra: <strong>{status === "aguardando" ? "Aguardando pagamento" : status === "aprovada" ? "Aprovada" : "Reembolsada (revogado)"}</strong></p>}
            </div>
          )}

          {access === "ativo" && s.session && (
            <div className="rounded-xl border-2 border-primary bg-card p-6">
              <h2 className="text-xl font-semibold">Acesso ativo</h2>
              <p className="mt-1 text-sm">Conectado (demonstração) como <strong>{s.session.email}</strong>.</p>
              <p className="mt-4 text-sm">A planilha e a anamnese acontecem <strong>somente no ChatGPT</strong>. Este portal não coleta, armazena nem envia dados de saúde.</p>
              <div className="mt-4 rounded-md bg-muted p-3 text-sm">
                Conexão com o ChatGPT: <strong data-testid="chatgpt">Pendente</strong> — ainda não configurada.
              </div>
              <div className="mt-4 grid gap-3 sm:flex sm:items-center">
                <a href={CHATGPT_URL} target="_blank" rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center rounded-md bg-brand-red px-4 py-2 font-semibold text-primary-foreground hover:opacity-90">
                  Criar minha planilha no ChatGPT
                </a>
                <p className="min-w-0 text-sm text-muted-foreground">Teste com a conta criadora. O plugin ainda é privado.</p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Este portal apenas simula o acesso. A permissão real é verificada pelo ChatGPT.</p>
              <button onClick={() => save(signOut(s))} className="mt-4 rounded-md border px-4 py-2 text-sm">Sair</button>
            </div>
          )}

          {access === "ativo" && s.session && <IntervalsDemo key={s.session.email} />}

          {access === "revogado" && (
            <div className="rounded-xl border-2 border-brand-red bg-card p-6">
              <h2 className="text-xl font-semibold text-brand-red">Acesso revogado</h2>
              <p className="mt-1 text-sm">A sessão foi verificada novamente e a compra não está mais ativa.</p>
              <button onClick={() => save(signOut(s))} className="mt-4 rounded-md border px-4 py-2 text-sm">Voltar à entrada</button>
            </div>
          )}

          {notice && (
            <p role="alert" className={`rounded-md border p-3 text-sm ${notice.kind === "erro" ? "border-brand-red text-brand-red" : notice.kind === "ok" ? "border-primary" : ""}`}>{notice.text}</p>
          )}

          <div className="rounded-xl border bg-card p-6">
            <h2 className="text-lg font-semibold">Caixa de entrada simulada</h2>
            {s.inbox.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nenhuma mensagem.</p> : (
              <ul className="mt-3 space-y-3">
                {s.inbox.map((m) => (
                  <li key={m.id} className="rounded-md border p-3 text-sm">
                    <p className="font-medium">{m.subject}</p>
                    <p className="text-muted-foreground">Para: {m.to}</p>
                    <p className="mt-1">{m.body}</p>
                    {m.token && <button onClick={() => onConsume(m.token!)} className="mt-2 rounded-md bg-primary px-3 py-1 text-primary-foreground">Abrir link simulado</button>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-xl border-2 border-dashed border-brand-red bg-card p-5">
            <h2 className="font-semibold">Controles do simulador</h2>
            <p className="mt-1 text-xs text-muted-foreground">Apenas demonstração. Não representam pagamentos reais.</p>
            <div className="mt-3 grid gap-2">
              <button onClick={() => guard() && save(simulateApproval(s, e))} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground">Simular compra aprovada</button>
              <button onClick={() => guard() && save(simulateRefund(s, e || s.session?.email || ""))} className="rounded-md bg-brand-red px-3 py-2 text-sm text-primary-foreground">Simular reembolso</button>
              <button onClick={() => { save(initialState()); setNotice(null); }} className="rounded-md border px-3 py-2 text-sm">Reiniciar demonstração</button>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-5 text-sm">
            <h2 className="font-semibold">Registro</h2>
            <ol className="mt-2 max-h-64 list-decimal space-y-1 overflow-auto pl-5 text-xs" data-testid="log">
              {s.log.map((l, i) => <li key={i}>{l}</li>)}
            </ol>
          </div>
          <div className="rounded-xl border bg-card p-5 text-sm">
            <h2 className="font-semibold">Suporte</h2>
            <a href="mailto:andre@menteatleta.com.br" className="text-primary underline">andre@menteatleta.com.br</a>
          </div>
        </aside>
      </main>
    </div>
  );
}
