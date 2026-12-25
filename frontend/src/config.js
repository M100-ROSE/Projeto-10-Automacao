const config = {
  "appName": "Automação",
  "description": "Automação de Processos — integrações, tarefas automáticas e fluxos de trabalho.",
  "tagline": "Automação de processos",
  "resource": {
    "route": "/fluxos",
    "listPath": "/api/workflows",
    "label": "Fluxos",
    "subtitle": "Fluxos de trabalho automatizados",
    "fields": [
      {
        "name": "name",
        "label": "Nome do fluxo",
        "required": true
      },
      {
        "name": "description",
        "label": "Descrição"
      },
      {
        "name": "triggers",
        "label": "Gatilho",
        "type": "select",
        "options": [
          "cron",
          "webhook",
          "timer"
        ],
        "default": "cron"
      },
      {
        "name": "createdBy",
        "label": "Criado por (usuário logado)",
        "type": "user",
        "required": true
      }
    ],
    "columns": [
      {
        "key": "name",
        "label": "Nome"
      },
      {
        "key": "status",
        "label": "Status"
      },
      {
        "key": "triggers",
        "label": "Gatilho"
      },
      {
        "key": "description",
        "label": "Descrição"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Integrações",
      "value": "3 tipos",
      "hint": "cron, webhook, timer"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;
