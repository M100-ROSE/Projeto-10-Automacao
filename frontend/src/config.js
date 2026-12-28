const config = {
  appName: "Automação",
  description: "Automação — fluxos, tarefas, integrações e estoque.",
  tagline: "Processos automáticos",
  resource: {
    route: "/fluxos",
    listPath: "/api/fluxos",
    label: "Fluxos",
    subtitle: "Fluxos de automação",
    fields: [
      { name: "name", label: "Nome", required: true },
      { name: "description", label: "Descrição" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["ativo", "inativo", "paused"],
        default: "ativo"
      },
      {
        name: "triggers",
        label: "Gatilho",
        type: "select",
        options: ["cron", "webhook", "timer"],
        default: "cron"
      }
    ],
    columns: [
      { key: "name", label: "Nome" },
      { key: "status", label: "Status" },
      { key: "triggers", label: "Gatilho" },
      { key: "createdBy.name", label: "Criado por" }
    ]
  },
  dashboardCards: [
    { label: "Módulos", value: "4", hint: "Fluxos, tarefas, integrações e estoque" },
    { label: "Diferencial", value: "Hapi", hint: "API REST com autenticação JWT" }
  ]
};
export default config;
