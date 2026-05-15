import type { SourceCategory } from "./types";

/** Datos de ejemplo hasta que el API devuelva fuentes por mensaje. */
export const EXAMPLE_SOURCE_CATEGORIES: SourceCategory[] = [
  {
    id: "jurisprudencia",
    title: "Buscó en jurisprudencia",
    variant: "jurisprudencia",
    count: 5,
    items: [
      {
        id: "j1",
        kindLabel: "Documento",
        title:
          "Sistema de información de Jurisprudencia del Poder Judicial — Expediente laboral N° 12345-2024",
      },
      {
        id: "j2",
        kindLabel: "Documento",
        title: "Casación laboral sobre despido arbitrario y reposición — Corte Superior de Lima",
      },
      {
        id: "j3",
        kindLabel: "Documento",
        title: "Precedente vinculante sobre horas extras y remuneración — STJ",
      },
      {
        id: "j4",
        kindLabel: "Documento",
        title: "Súmula jurisprudencial aplicable a relaciones de trabajo a plazo determinado",
      },
      {
        id: "j5",
        kindLabel: "Documento",
        title: "Análisis de sentencia sobre hostigamiento laboral y daño moral",
      },
    ],
  },
  {
    id: "legislacion",
    title: "Buscó en legislación",
    variant: "legislacion",
    count: 5,
    items: [
      {
        id: "l1",
        kindLabel: "Documento",
        title: "Compendio de Normas Laborales — Decreto Legislativo N° 728 y normas conexas",
      },
      {
        id: "l2",
        kindLabel: "Documento",
        title: "Ley General del Trabajo — Texto actualizado y reglamentos",
      },
      {
        id: "l3",
        kindLabel: "Documento",
        title: "Ley de Productividad y Competitividad Laboral — Bustamante y Galdames",
      },
      {
        id: "l4",
        kindLabel: "Documento",
        title: "Reglamento de la Ley de Seguridad y Salud en el Trabajo",
      },
      {
        id: "l5",
        kindLabel: "Documento",
        title: "Normas sobre beneficios sociales y gratificaciones legales",
      },
    ],
  },
];
