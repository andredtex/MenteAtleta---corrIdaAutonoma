import { describe, expect, it } from "vitest";
import { consumeLink, initialState, LINK_TTL_MS, requestLink, sessionAccess, simulateApproval, simulateRefund, ensurePurchase } from "../lib/demo/engine";

const E = "atleta@example.test";
describe("fluxo simulado", () => {
  it("aguardar → aprovar → link → consumir → reuso recusado → revogar", () => {
    let s = initialState();
    const r0 = requestLink(s, E, 0, "t0"); s = r0.state;
    expect(r0.outcome).toBe("aguardando");
    s = simulateApproval(s, E);
    const r1 = requestLink(s, E, 1000, "t1"); s = r1.state;
    expect(r1.outcome).toBe("enviado");
    const c1 = consumeLink(s, "t1", 2000); s = c1.state;
    expect(c1.outcome).toBe("ok");
    expect(sessionAccess(s)).toBe("ativo");
    expect(consumeLink(s, "t1", 3000).outcome).toBe("usado");
    s = simulateRefund(s, E);
    expect(sessionAccess(s)).toBe("revogado");
    expect(requestLink(s, E, 4000, "t2").outcome).toBe("revogado");
  });
  it("link expira após 15 min", () => {
    let s = simulateApproval(initialState(), E);
    s = requestLink(s, E, 0, "t").state;
    expect(consumeLink(s, "t", LINK_TTL_MS + 1).outcome).toBe("expirado");
  });
  it("recusa e-mails não sintéticos", () => {
    expect(() => ensurePurchase(initialState(), "real@gmail.com")).toThrow();
  });
  it("reembolso invalida link pendente", () => {
    let s = simulateApproval(initialState(), E);
    s = requestLink(s, E, 0, "t").state;
    s = simulateRefund(s, E);
    expect(consumeLink(s, "t", 10).outcome).toBe("usado");
  });
});
