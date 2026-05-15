export type RefineWithAnswersRequest = {
  query: string;
  questions: Array<{
    question: string;
    answer: string;
  }>;
};

export type RefineWithAnswersResponse = {
  /** Consulta original integrada con el contexto de las respuestas del cliente. */
  query: string;
};
