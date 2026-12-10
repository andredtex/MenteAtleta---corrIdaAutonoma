// Contratos da futura integração real. Sem implementação ativa, sem endpoints.
export type EntitlementStatus = "aguardando" | "aprovada" | "reembolsada";

export type HotmartEvent = "PURCHASE_APPROVED" | "PURCHASE_REFUNDED" | "PURCHASE_CHARGEBACK" | "PURCHASE_CANCELED";

export function mapHotmartEvent(ev: HotmartEvent): EntitlementStatus {
  return ev === "PURCHASE_APPROVED" ? "aprovada" : "reembolsada";
}

export type ChatGptConnectionState = "pendente"; // nunca "conectado" até existir OAuth real

export const PRODUCTION_ENABLED = false as const;
