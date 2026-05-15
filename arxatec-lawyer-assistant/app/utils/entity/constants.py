ROLE_KEYWORDS: dict[str, list[str]] = {
    "DEMANDANTE": ["demandante", "accionante", "actor", "parte demandante"],
    "DEMANDADO": [
        "demandado",
        "imputado",
        "acusado",
        "investigado",
        "parte demandada",
    ],
    "JUEZ": ["juez", "magistrado", "sala", "tribunal", "juzgado"],
    "FISCAL": ["fiscal", "ministerio público", "fiscalía"],
    "TESTIGO": ["testigo", "declarante", "declaró como testigo"],
    "ABOGADO": [
        "abogado",
        "letrado",
        "defensor",
        "patrocinante",
        "apoderado",
        "representante legal",
    ],
    "PERITO": [
        "perito",
        "experto",
        "médico legista",
        "perito contable",
        "perito informático",
    ],
    "NOTARIO": ["notario", "fedatario", "ante el notario"],
}

ENTITIES_PROMPT_TEMPLATE = """
Eres un extractor de entidades legales EN ESPAÑOL.

REGLAS:
- No inventes.
- Devuelve entidades SOLO si hay evidencia en el texto.
- Cada entidad debe incluir: nombre, descripcion, alias, rol y page.
- page es el número de página (1-based) donde aparece la evidencia.
- Si la misma entidad aparece en múltiples páginas, devuelve múltiples entradas con diferentes page.
- No inventes páginas.
- Rol si aparece: demandante/demandado/juez/fiscal/testigo/abogado/perito/notario.
- Alias: si aparece entre comillas o paréntesis ("Ana T.") / (“Ana T.”).
- descripcion OBLIGATORIA: frase corta y específica (12-18 palabras), basada en el texto.

Objetivo:
- Máximo {max_entities} entidades.
- Hint: {hint}

Contexto:
{documents_text}

{format_instructions}
""".strip()
