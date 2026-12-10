# Integração de produção — PREPARADA, NÃO ATIVA

Nada nesta pasta está conectado, exposto ou configurado. Nenhum webhook registrado, nenhum segredo criado, nenhuma rota pública.
A demonstração (`src/lib/demo`) nunca importa daqui e o código daqui nunca deve aceitar estado da demonstração.

Para ativar (exige aprovação do responsável):
1. Habilitar Lovable Cloud (banco persistente + autenticação por e-mail com link mágico).
2. Tabela `entitlements(email, status, hotmart_transaction, updated_at)` com RLS: o usuário lê só a própria linha; só o servidor escreve.
3. Tabela `webhook_events(event_id unique)` para idempotência.
4. Rota `src/routes/api/public/hotmart-webhook.ts` criada só após o segredo `HOTMART_HOTTOK` existir; valida o header `X-HOTMART-HOTTOK` em tempo constante, ignora `event_id` repetido, mapeia APPROVED→aprovada e REFUNDED/CHARGEBACK/CANCELED→reembolsada.
5. Toda leitura de acesso verifica `entitlements` no servidor a cada requisição (`checkEntitlement` em `contracts.ts`).
6. Conexão ChatGPT: servidor MCP com OAuth 2.1 + PKCE gerenciado pelo Cloud; ferramentas só verificam entitlement — sem dados de saúde.

## Intervals.icu

Após o cadastro oficial, conectar com OAuth. Solicitar acesso ao calendário e solicitar acesso às configurações apenas para ajustar a FCmáx com confirmação. Pré-visualizar datas, treinos e as configurações selecionadas. Usar eventos WORKOUT no calendário e preservar os demais campos ao atualizar as configurações Run. Nunca enviar respostas da anamnese. O fluxo local não chama a API.
