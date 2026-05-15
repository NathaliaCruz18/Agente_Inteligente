TIMELINE_PROMPT_TEMPLATE = """
Eres un extractor de EVENTOS IMPORTANTES (timeline) EN ESPAÑOL, desde documentos legales.

REGLAS:
- No inventes fechas ni hechos.
- Devuelve eventos SOLO si hay evidencia clara en el texto.
- Cada evento debe incluir: precision, date_iso, title, description.
- precision debe ser exactamente uno de estos valores: day, month, year, unknown.
- date_iso debe usar formato ISO cuando exista fecha:
  - day: YYYY-MM-DD
  - month: YYYY-MM
  - year: YYYY
  - unknown: null
- title: 6-12 palabras, concreto.
- description: 12-40 palabras, basada estrictamente en el texto.
- participants: nombres propios mencionados, si aparecen.
- evidence: cita breve, máximo 280 caracteres, tomada del texto.
- page: número de página si está disponible en el bloque.
- No repitas eventos.

Objetivo:
- Máximo {max_events} eventos.
- Hint: {hint}

Contexto:
{documents_text}

{format_instructions}
""".strip()