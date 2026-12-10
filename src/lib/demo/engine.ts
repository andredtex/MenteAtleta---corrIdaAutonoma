// DEMONSTRAÇÃO LOCAL — nada aqui concede acesso real. Estado vive só no navegador.
export const DEMO_DOMAIN = "@example.test";
export const LINK_TTL_MS = 15 * 60 * 1000;

export type PurchaseStatus = "aguardando" | "aprovada" | "reembolsada";
export type DemoLink = { token: string; email: string; expiresAt: number; usedAt?: number };
export type DemoMessage = { id: string; to: string; subject: string; body: string; token?: string; at: number };
export type DemoState = {
  purchases: Record<string, PurchaseStatus>;
  links: DemoLink[];
  inbox: DemoMessage[];
  session: { email: string } | null;
  log: string[];
};

export const initialState = (): DemoState => ({ purchases: {}, links: [], inbox: [], session: null, log: [] });

export function isDemoEmail(email: string): boolean {
  const e = email.trim().toLowerCase();
  return /^[a-z0-9._+-]+@example\.test$/.test(e);
}

const norm = (e: string) => e.trim().toLowerCase();
const add = (s: DemoState, line: string): DemoState => ({ ...s, log: [...s.log, line] });

export function ensurePurchase(s: DemoState, email: string): DemoState {
  const e = norm(email);
  if (!isDemoEmail(e)) throw new Error("Use apenas e-mails sintéticos terminados em @example.test.");
  if (s.purchases[e]) return s;
  return add({ ...s, purchases: { ...s.purchases, [e]: "aguardando" } }, `Compra simulada criada (aguardando) para ${e}`);
}

export function simulateApproval(s: DemoState, email: string): DemoState {
  const e = norm(email);
  const base = ensurePurchase(s, e);
  return add({ ...base, purchases: { ...base.purchases, [e]: "aprovada" } }, `SIMULAÇÃO: compra aprovada para ${e}`);
}

export function simulateRefund(s: DemoState, email: string): DemoState {
  const e = norm(email);
  const base = ensurePurchase(s, e);
  // Revoga também links pendentes.
  const links = base.links.map((l) => (l.email === e && !l.usedAt ? { ...l, usedAt: -1 } : l));
  return add({ ...base, links, purchases: { ...base.purchases, [e]: "reembolsada" } }, `SIMULAÇÃO: reembolso — acesso revogado para ${e}`);
}

export type RequestResult = { state: DemoState; outcome: "enviado" | "aguardando" | "revogado" };

export function requestLink(s: DemoState, email: string, now: number, token: string): RequestResult {
  const e = norm(email);
  const base = ensurePurchase(s, e);
  const status = base.purchases[e];
  if (status === "aguardando") return { state: add(base, `Link negado: pagamento pendente (${e})`), outcome: "aguardando" };
  if (status === "reembolsada") return { state: add(base, `Link negado: acesso revogado (${e})`), outcome: "revogado" };
  const link: DemoLink = { token, email: e, expiresAt: now + LINK_TTL_MS };
  const msg: DemoMessage = {
    id: token, to: e, at: now, token,
    subject: "[SIMULADO] Seu link de acesso — corrIda Autônoma",
    body: "Link de uso único, válido por 15 minutos. Mensagem simulada: nenhum e-mail real foi enviado.",
  };
  return { state: add({ ...base, links: [...base.links, link], inbox: [msg, ...base.inbox] }, `Link simulado emitido para ${e}`), outcome: "enviado" };
}

export type ConsumeOutcome = "ok" | "invalido" | "usado" | "expirado" | "sem-acesso";

export function consumeLink(s: DemoState, token: string, now: number): { state: DemoState; outcome: ConsumeOutcome } {
  const link = s.links.find((l) => l.token === token);
  if (!link) return { state: add(s, "Link recusado: inválido"), outcome: "invalido" };
  if (link.usedAt !== undefined) return { state: add(s, "Link recusado: já utilizado (reuso bloqueado)"), outcome: "usado" };
  if (now > link.expiresAt) return { state: add(s, "Link recusado: expirado"), outcome: "expirado" };
  const links = s.links.map((l) => (l.token === token ? { ...l, usedAt: now } : l));
  if (s.purchases[link.email] !== "aprovada") return { state: add({ ...s, links }, "Link recusado: sem compra aprovada"), outcome: "sem-acesso" };
  return { state: add({ ...s, links, session: { email: link.email } }, `Sessão de demonstração iniciada (${link.email})`), outcome: "ok" };
}

/** Revalida a sessão a cada uso: só vale com compra aprovada no momento. */
export function sessionAccess(s: DemoState): "sem-sessao" | "ativo" | "revogado" {
  if (!s.session) return "sem-sessao";
  return s.purchases[s.session.email] === "aprovada" ? "ativo" : "revogado";
}

export const signOut = (s: DemoState): DemoState => add({ ...s, session: null }, "Sessão encerrada");
