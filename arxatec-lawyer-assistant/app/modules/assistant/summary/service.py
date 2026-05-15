from app.constants.llm import DEEPSEEK_REASONER
from app.infrastructure.llm.factory import get_llm_client

from .repository import get_case_chunks
from .schemas import FileChunkDocument, SummaryRequest, SummaryResponse

IMPORTANT_KEYWORDS: tuple[str, ...] = (
    "demanda",
    "contestacion",
    "hechos",
    "pretension",
    "petitorio",
    "riesgo",
    "plazo",
    "vencimiento",
    "audiencia",
    "sentencia",
    "resolucion",
    "prueba",
    "evidencia",
    "contrato",
    "incumplimiento",
    "monto",
    "indemnizacion",
    "acuerdo",
    "conciliacion",
    "apelacion",
    "medida cautelar",
    "peritaje",
    "cronologia",
    "fecha",
)
MAX_IMPORTANT_CHUNKS = 60
MAX_CHARS_PER_CHUNK = 1200
MAX_CONTEXT_LIST_ITEMS = 20


async def get_summary_service(req: SummaryRequest) -> SummaryResponse:
    """Build a legal executive summary for one case from vector-store chunks."""
    chunks = get_case_chunks(workspace_id=req.workspace_id, case_id=req.case_id)
    important_chunks = select_important_chunks(chunks) if chunks else []
    documents_text = format_chunks_for_prompt(important_chunks)

    llm_client = get_llm_client(
        model=DEEPSEEK_REASONER,
        max_tokens=1400,
    )
    summary = await llm_client.generate(
        human_prompt=build_summary_prompt(req, documents_text),
        system_prompt=build_system_prompt(),
    )

    return SummaryResponse(
        summary=summary.strip(),
        total_chunks=len(chunks),
        important_chunks=len(important_chunks),
    )


def select_important_chunks(chunks: list[FileChunkDocument]) -> list[FileChunkDocument]:
    """Prioritize chunks likely to contain legally relevant information."""
    scored: list[tuple[int, FileChunkDocument]] = []
    for chunk in chunks:
        content = chunk.page_content.lower()
        score = sum(1 for keyword in IMPORTANT_KEYWORDS if keyword in content)
        if chunk.metadata.page is not None and chunk.metadata.page <= 3:
            # First pages often include case framing and key requests.
            score += 1
        scored.append((score, chunk))

    scored.sort(
        key=lambda item: (
            item[0],
            len(item[1].page_content),
        ),
        reverse=True,
    )

    selected = [chunk for _, chunk in scored[:MAX_IMPORTANT_CHUNKS]]
    selected.sort(
        key=lambda chunk: (
            chunk.metadata.file_name,
            chunk.metadata.page if chunk.metadata.page is not None else 10_000,
            chunk.metadata.chunk_index,
        )
    )
    return selected


def format_chunks_for_prompt(chunks: list[FileChunkDocument]) -> str:
    """Render selected chunks into a compact, traceable prompt payload."""
    lines: list[str] = []
    for idx, chunk in enumerate(chunks, start=1):
        page = chunk.metadata.page if chunk.metadata.page is not None else "N/A"
        content = chunk.page_content.strip()
        content = content[:MAX_CHARS_PER_CHUNK]
        lines.append(
            "\n".join(
                [
                    f"[Fragmento {idx}]",
                    f"Archivo: {chunk.metadata.file_name}",
                    f"Pagina: {page}",
                    f"Contenido: {content}",
                ]
            )
        )
    return "\n\n".join(lines)


def build_system_prompt() -> str:
    """System instruction focused on concise legal analysis."""
    return (
        "Eres un asistente legal interno para abogados. "
        "Analiza evidencia documental y responde con precision. "
        "No inventes hechos; si falta informacion, dilo explicitamente."
    )


def build_summary_prompt(req: SummaryRequest, documents_text: str) -> str:
    """Create the summary prompt with executive structure and legal focus."""
    prompt = f"""
Eres el asistente legal interno de un abogado. No hablas con clientes ni simulas conversaciones.
Genera un resumen ejecutivo del caso {req.case_id} del workspace {req.workspace_id}.
"""

    if req.lawyer:
        prompt += build_lawyer_prompt(req)

    if req.case_detail:
        prompt += build_case_detail_prompt(req)

    if req.client:
        prompt += build_client_prompt(req)

    if req.events:
        prompt += f"Eventos:\n{build_events_prompt(req)}"

    if req.notes:
        prompt += f"Notas:\n{build_notes_prompt(req)}"

    if req.tasks:
        prompt += f"Tareas:\n{build_tasks_prompt(req)}"

    prompt += """
OBJETIVOS:
- Reconstruir la cronologia del caso con precision.
- Identificar los hechos juridicamente relevantes.
- Diferenciar claramente entre:
  (a) hechos respaldados por documentos
  (b) informacion proveniente solo del contexto estructurado
- Detectar contradicciones, vacios o debilidad probatoria.
- Evaluar implicaciones legales basicas (sin especular en exceso).

REGLAS CRITICAS:
- NO inventes hechos.
- Si falta informacion clave, indica: "informacion insuficiente".
- Si algo no esta respaldado por documentos: marcar como "no verificado documentalmente".
- Si hay contradicciones: destacarlas explicitamente.
- Prioriza siempre evidencia documental sobre notas o contexto.

FORMATO OBLIGATORIO:

1. RESUMEN DEL CASO
Explica de forma narrativa:
- Como inicio el conflicto
- Que hechos relevantes ocurrieron
- Situacion actual del caso

2. CRONOLOGIA CLAVE
Lista ordenada de eventos importantes (bullet points cortos).

3. HECHOS CLAVE PROBADOS
Solo hechos respaldados por documentos.

4. HECHOS NO VERIFICADOS
Hechos provenientes de contexto estructurado sin respaldo documental.

5. RIESGOS Y ALERTAS
- Riesgos legales
- Debilidades probatorias
- Contradicciones detectadas

6. VACIOS DE INFORMACION
Que falta para poder evaluar correctamente el caso.

7. RECOMENDACIONES INMEDIATAS
Acciones concretas, tacticas y ejecutables para el abogado.
"""

    if documents_text:
        prompt += f"\nFragmentos del caso:\n{documents_text}\n"
    else:
        prompt += (
            "\nNo se recuperaron fragmentos documentales para este caso. "
            "Construye el resumen usando exclusivamente el contexto estructurado enviado.\n"
        )

    return prompt.strip()


def build_lawyer_prompt(req: SummaryRequest) -> str:
    lawyer = req.lawyer
    if lawyer is None:
        return ""

    prompt = f"Abogado: {lawyer.full_name}"
    if lawyer.speciality:
        prompt += f", {lawyer.speciality}"
    if lawyer.experience:
        prompt += f", {lawyer.experience} anos de experiencia"
    prompt += "\n"

    if lawyer.biography:
        prompt += f"- Bio: {lawyer.biography}\n"
    if lawyer.email or lawyer.phone or lawyer.linkedin:
        prompt += f"- Contacto: {lawyer.email or ''} | {lawyer.phone or ''} | {lawyer.linkedin or ''}\n"
    if lawyer.address:
        prompt += f"- Direccion: {lawyer.address}\n"

    return prompt


def build_case_detail_prompt(req: SummaryRequest) -> str:
    case_detail = req.case_detail
    if case_detail is None:
        return ""

    prompt = f"Detalle del caso: {case_detail.title}"
    if case_detail.description:
        prompt += f" | {case_detail.description}"
    if case_detail.urgency:
        prompt += f" | {case_detail.urgency}"
    if case_detail.status:
        prompt += f" | {case_detail.status}"
    if case_detail.category:
        prompt += f" | {case_detail.category}"
    if case_detail.reference_code:
        prompt += f" | {case_detail.reference_code}"
    if case_detail.created_at:
        prompt += f" | {case_detail.created_at}"
    prompt += "\n"

    return prompt


def build_client_prompt(req: SummaryRequest) -> str:
    client = req.client
    if client is None:
        return ""

    prompt = f"Cliente: {client.full_name}\n"
    if client.dni:
        prompt += f"- DNI: {client.dni}\n"
    if client.email or client.phone:
        prompt += f"- Contacto: {client.email or ''} | {client.phone or ''}\n"

    return prompt


def build_events_prompt(req: SummaryRequest) -> str:
    events_text = ""
    for event_index, event in enumerate(req.events[:MAX_CONTEXT_LIST_ITEMS]):
        events_text += f"Evento numero {event_index}\n"
        events_text += f"Titulo: {event.title}\n"
        events_text += f"Descripcion: {event.description or ''}\n"
        events_text += f"Fecha de inicio: {event.start_date or ''}\n"
        events_text += f"Fecha de fin: {event.end_date or ''}\n"
        events_text += f"Ubicacion: {event.location or ''}\n\n"

    return events_text


def build_notes_prompt(req: SummaryRequest) -> str:
    notes_text = ""
    for note_index, note in enumerate(req.notes[:MAX_CONTEXT_LIST_ITEMS]):
        notes_text += f"Nota numero {note_index}\n"
        notes_text += f"Titulo: {note.title or ''}\n"
        notes_text += f"Contenido: {note.content}\n\n"

    return notes_text


def build_tasks_prompt(req: SummaryRequest) -> str:
    tasks_text = ""
    for task_index, task in enumerate(req.tasks[:MAX_CONTEXT_LIST_ITEMS]):
        tasks_text += f"Tarea numero {task_index}\n"
        tasks_text += f"Titulo: {task.title}\n"
        tasks_text += f"Descripcion: {task.description or ''}\n\n"

    return tasks_text
