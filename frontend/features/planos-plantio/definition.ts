import type { ResourceDefinition } from "@/lib/contracts";

export const resource = {
  key: "desafios-otimizacao/planos-plantio",
  title: "Planejamento de plantio",
  endpoints: [
    {
      id: "gerar",
      method: "POST",
      path: "/desafios-otimizacao/planos-plantio/talhoes/:talhaoId",
      route: "/desafios-otimizacao/planos-plantio/talhoes/[talhaoId]",
      title: "Gera e salva uma recomendação de plantio para o talhão",
      permission: "fazendas:visualizar",
      permissions: ["fazendas:visualizar", "plantios:listar"],
      authenticated: true,
      body: [],
      query: [],
      params: [
        {
          name: "talhaoId",
          label: "talhaoId",
          kind: "text",
          required: true,
          format: "uuid",
        },
      ],
      source: "backend/src/desafios-otimizacao/planos-plantio.controller.ts",
    },
    {
      id: "obter",
      method: "GET",
      path: "/desafios-otimizacao/planos-plantio/:id",
      route: "/desafios-otimizacao/planos-plantio/[id]",
      title: "Recupera a recomendação gravada no momento do cálculo",
      permission: "fazendas:visualizar",
      permissions: ["fazendas:visualizar", "plantios:listar"],
      authenticated: true,
      body: [],
      query: [],
      params: [
        {
          name: "id",
          label: "ID do registro",
          kind: "text",
          required: true,
          format: "uuid",
        },
      ],
      source: "backend/src/desafios-otimizacao/planos-plantio.controller.ts",
    },
  ],
} satisfies ResourceDefinition;
