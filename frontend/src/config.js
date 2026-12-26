const config = {
  appName: "Automação",
  description: "Automação — fluxos, gatilhos, execuções e cálculo de custo.",
  tagline: "Processos automáticos",
  resource: {
    route: "/fluxos",
    listPath: "/api/fluxos",
    label: "Fluxos",
    subtitle: "Fluxos de automação",
    fields: [
      { name: "nome", label: "Nome", required: true },
      { name: "gatilho", label: "Gatilho", required: true },
      { name: "acao", label: "Ação", required: true },
      { name: "custo", label: "Custo (R$)", type: "number" }
    ],
    columns: [
      { key: "nome", label: "Nome" },
      { key: "gatilho", label: "Gatilho" },
      { key: "acao", label: "Ação" },
      { key: "custo", label: "Custo" }
    ],
    cards: [
      { label: "Módulos", value: "3", hint: "Fluxos, gatilhos, execuções" },
      { label: "Diferencial", value: "Custo", hint: "cálculo automático de custo" }
    ]
  }
};
export default config;