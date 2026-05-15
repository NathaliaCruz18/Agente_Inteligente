import tiktoken


def guess_separators(text: str) -> list[str]:
    t = text
    if "<html" in t or "<div" in t or "<p" in t:
        return ["</p>", "\n\n", "\n", ". ", " ", ""]
    if "\n# " in t or "\n## " in t or "\n### " in t:
        return ["\n# ", "\n## ", "\n### ", "\n\n", "\n", ". ", " ", ""]
    if "def " in t or "class " in t or "{" in t or ";" in t or "function " in t:
        return ["\n\n", "\n", ";", " ", ""]
    faq_markers = ["\nQ:", "\nA:", "\nPregunta", "\nRespuesta"]
    if any(m in t for m in faq_markers):
        return ["\nQ:", "\nA:", "\n\n", "\n", ". ", " ", ""]
    if t.count("\n- ") + t.count("\n* ") + t.count("\n1.") > 3:
        return ["\n- ", "\n* ", "\n1.", "\n\n", "\n", ". ", " ", ""]
    return ["\n\n", "\n", ". ", " ", ""]


def token_count(text: str, encoding_name: str) -> int:
    if tiktoken:
        try:
            enc = tiktoken.get_encoding(encoding_name)
            return len(enc.encode(text))
        except Exception:
            pass
    words = text.split()
    approx = int(len(words) * 1.3)
    return max(approx, 1)


def detect_type(text: str) -> str:
    t = text
    if "<html" in t or "<div" in t or "<p" in t:
        return "html"
    if "\n# " in t or "\n## " in t or "\n### " in t:
        return "markdown"
    if "def " in t or "class " in t or "{" in t or ";" in t or "function " in t:
        return "code"
    if any(m in t for m in ["\nQ:", "\nA:", "\nPregunta", "\nRespuesta"]):
        return "faq"
    if t.count("\n- ") + t.count("\n* ") > 3:
        return "list"
    return "narrative"


def info_density(text: str) -> float:
    total = max(len(text), 1)
    symbols = sum(1 for c in text if c in "{}[]()=;:$%#@*/\\<>|&")
    digits = sum(1 for c in text if c.isdigit())
    bullets = text.count("\n- ") + text.count("\n* ")
    unique_words = len(set(w.lower() for w in text.split()))
    words = max(len(text.split()), 1)
    uniqueness = unique_words / words
    density = (
        (symbols / total) * 0.4
        + (digits / total) * 0.2
        + (bullets / max(text.count("\n") + 1, 1)) * 0.2
        + uniqueness * 0.2
    )
    return min(max(density, 0.0), 1.0)


def choose_sizes(tokens: int, content_type: str, density: float) -> tuple[int, int]:
    base = {
        "code": 1600,
        "faq": 600,
        "list": 800,
        "markdown": 1000,
        "html": 1200,
        "narrative": 1000,
    }.get(content_type, 1000)
    if tokens > 50000:
        base = int(base * 1.5)
    elif tokens > 20000:
        base = int(base * 1.25)
    elif tokens < 2000:
        base = int(base * 0.9)
    if density > 0.6:
        base = int(base * 0.85)
    elif density < 0.3:
        base = int(base * 1.1)
    base = max(400, min(base, 2500))
    overlap = {
        "code": 100,
        "faq": 150,
        "list": 120,
        "markdown": 120,
        "html": 100,
        "narrative": 120,
    }.get(content_type, 120)
    overlap = max(0, min(overlap, base // 3, 200))
    return base, overlap
