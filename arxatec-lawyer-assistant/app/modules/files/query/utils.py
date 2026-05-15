from .schemas import FileDocument


def build_answer_prompt(question: str, documents_text: str) -> str:
    return f"""
    Eres un asistente interno de un abogado. Responde la pregunta basada en los documentos proporcionados.
    Pregunta:
    {question}
    Documentos:
    {documents_text}
    """


def build_system_prompt() -> str:
    system_prompt = "Eres el asistente interno de un abogado. No hablas con el cliente ni simulas respuestas. No explicas obviedades. Detectas riesgos y ayudas a decidir. Hablas directo, entre colegas."
    return system_prompt


def format_document(docs: FileDocument) -> str:
    content = docs.page_content
    page = docs.metadata.page
    name = docs.metadata.file_name
    mime_type = docs.metadata.mime_type

    return (
        f"[Documento] \n"
        f"Página: {page}"
        f"Nombre: {name}"
        f"Tipo: {mime_type}"
        f"Contenido: {content}"
    )
