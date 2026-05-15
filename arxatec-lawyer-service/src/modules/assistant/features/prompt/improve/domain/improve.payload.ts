export type ImprovePromptItem = {
  question: string;
  /** Tres respuestas sugeridas que el usuario podría dar a la pregunta. */
  answers: [string, string, string];
};

export type ImprovePromptResponse = {
  items: ImprovePromptItem[];
};
