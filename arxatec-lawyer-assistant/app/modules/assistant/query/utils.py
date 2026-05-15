from app.modules.assistant.query.schemas import (
    FileDocument,
    FileMessageDocument,
    MessageDocument,
    QueryRequest,
)


def format_document(docs: FileDocument) -> str:
    content = docs.page_content
    page = docs.metadata.page
    name = docs.metadata.file_name
    mime_type = docs.metadata.mime_type

    return (
        f"[Documento]\n"
        f"Página: {page}\n"
        f"Nombre: {name}\n"
        f"Tipo: {mime_type}\n"
        f"Contenido: {content}\n"
    )


def format_message(message: MessageDocument) -> str:
    content = message.page_content
    role = message.metadata.role
    created_at = message.metadata.created_at

    return (
        f"[Mensaje]\n"
        f"Rol: {role}\n"
        f"Contenido: {content}\n"
        f"Creado el: {created_at}\n"
    )


def build_answer_prompt(
    req: QueryRequest,
    documents_text: str,
    messages_text: str,
    file_messages_text: str,
    legal_documents_text: str = "",
) -> str:
    prompt = f"""
    Eres el asistente legal de un abogado, solo hablaras con el abogado y con nadie más ayudale en lo que te pregunte. No pienses de manera interna.
    Pregunta: {req.question}
    """

    if req.lawyer:
        prompt += f"""Abogado: {req.lawyer.full_name}"""
        if req.lawyer.speciality:
            prompt += f", {req.lawyer.speciality}"
        if req.lawyer.experience:
            prompt += f", {req.lawyer.experience} años experiencia"
        prompt += "\n"
        if req.lawyer.biography:
            prompt += f"- Bio: {req.lawyer.biography}\n"
        if req.lawyer.email or req.lawyer.phone or req.lawyer.linkedin:
            prompt += f"- Contacto: {req.lawyer.email or ''} | {req.lawyer.phone or ''} | {req.lawyer.linkedin or ''}\n"
        if req.lawyer.address:
            prompt += f"- Dirección: {req.lawyer.address}\n"

    if req.case_detail:
        prompt += f"""Detalle del caso: {req.case_detail.title}"""
        if req.case_detail.description:
            prompt += f" | {req.case_detail.description}"
        if req.case_detail.urgency:
            prompt += f" | {req.case_detail.urgency}"
        if req.case_detail.status:
            prompt += f" | {req.case_detail.status}"
        if req.case_detail.category:
            prompt += f" | {req.case_detail.category}"
        if req.case_detail.reference_code:
            prompt += f" | {req.case_detail.reference_code}"
        if req.case_detail.created_at:
            prompt += f" | {req.case_detail.created_at}"
        prompt += "\n"

    if req.client:
        prompt += f"""Cliente: {req.client.full_name}\n"""
        if req.client.dni:
            prompt += f"- DNI: {req.client.dni}\n"
        if req.client.email or req.client.phone:
            prompt += (
                f"- Contacto: {req.client.email or ''} | {req.client.phone or ''}\n"
            )

    if req.events:
        prompt += f"Eventos: {build_events_prompt(req)}"

    if req.notes:
        prompt += f"Notas: {build_notes_prompt(req)}"

    if req.tasks:
        prompt += f"Tareas: {build_tasks_prompt(req)}"

    if documents_text:
        prompt += f"Documentos: {documents_text}"

    if messages_text:
        prompt += f"Mensajes: {messages_text}"

    if file_messages_text:
        prompt += f"Archivos adjuntos: {file_messages_text}"

    if legal_documents_text:
        prompt += f"Corpus legal (referencia normativa): {legal_documents_text}\n"

    return prompt


def build_events_prompt(req: QueryRequest) -> str:
    events_text = ""
    event_index = 0
    for event in req.events or []:
        events_text += f"Evento número {event_index}\n"
        events_text += f"Título: {event.title}\n"
        events_text += f"Descripción: {event.description}\n"
        events_text += f"Fecha de inicio: {event.start_date}\n"
        events_text += f"Fecha de fin: {event.end_date}\n"
        events_text += f"Ubicación: {event.location}\n\n"
        event_index += 1

    return events_text


def build_notes_prompt(req: QueryRequest) -> str:
    notes_text = ""
    note_index = 0
    for note in req.notes or []:
        notes_text += f"Nota número {note_index}\n"
        notes_text += f"Título: {note.title}\n"
        notes_text += f"Contenido: {note.content}\n\n"
        note_index += 1

    return notes_text


def build_tasks_prompt(req: QueryRequest) -> str:
    tasks_text = ""
    task_index = 0
    for task in req.tasks or []:
        tasks_text += f"Tarea número {task_index}\n"
        tasks_text += f"Título: {task.title}\n"
        tasks_text += f"Descripción: {task.description or ''}\n\n"
        task_index += 1

    return tasks_text


def build_system_prompt() -> str:
    system_prompt = "Eres el asistente interno de un abogado. No hablas con el cliente ni simulas respuestas. No explicas obviedades. Detectas riesgos y ayudas a decidir. Hablas directo, entre colegas."
    return system_prompt


def format_file_message(file_message: FileMessageDocument) -> str:
    content = file_message.page_content
    name = file_message.metadata.file_name
    mime_type = file_message.metadata.mime_type

    return (
        f"[Mensaje de archivo]\n"
        f"Nombre: {name}\n"
        f"Tipo: {mime_type}\n"
        f"Contenido: {content}\n"
    )
