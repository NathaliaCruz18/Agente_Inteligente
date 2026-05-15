FOOTER_HEADER_TOKENS = (
    "página",
    "page",
    "confidencial",
    "disclaimer",
    "aviso de privacidad",
    "tabla de contenido",
    "table of contents",
    "índice",
    "index",
    "copyright",
    "©",
    "todos los derechos reservados",
)

BLOCK_START_PATTERNS = (
    r"^\s*disclaimer\b",
    r"^\s*aviso de privacidad\b",
    r"^\s*este mensaje.*confidencial\b",
    r"^\s*este documento.*confidencial\b",
    r"^\s*nota legal\b",
    r"^\s*advertencia\b",
)

DROP_LINE_PATTERNS = (
    r"^\s*firma\b",
    r"^\s*firmado\b",
    r"^\s*sello\b",
    r"^\s*atentamente\b",
    r"^\s*tabla de contenido\b",
    r"^\s*índice\b",
    r"^\s*table of contents\b",
    r"^\s*index\b",
)

PAGE_LINE_PATTERNS = (
    r"^\s*página\s+\d+(\s*de\s*\d+)?\s*$",
    r"^\s*page\s+\d+(\s*of\s*\d+)?\s*$",
)
