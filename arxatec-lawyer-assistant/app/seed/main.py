import random
import uuid
from datetime import date, datetime, timedelta, timezone

from loguru import logger

from app.config.database import get_session
from app.db.models import Document, DocumentRelation


BASE_S3_KEY = "private/users/0412323c-6a4a-4696-b37a-d2d51fc7866c/folders/root/cases/45a70207-914a-44c3-93d1-16daca586971/8e297557-2428-43f3-af00-74dc7d423eb7.pdf"

PERU_CONSTITUTIONAL_SOURCES = [
    "Congreso de la República",
    "Tribunal Constitucional",
    "Diario Oficial El Peruano",
    "Poder Judicial",
    "Ministerio de Justicia y Derechos Humanos",
    "Defensoría del Pueblo",
    "Jurado Nacional de Elecciones",
]

DOCUMENT_TEMPLATES = [
    {
        "title": "Constitución Política del Perú",
        "legal_area": "Constitucional",
        "subarea": "Derechos Fundamentales",
        "source": "Congreso de la República",
        "status": "Vigente",
    },
    {
        "title": "Constitución Política del Perú - Artículos sobre Derechos Fundamentales",
        "legal_area": "Constitucional",
        "subarea": "Derechos Fundamentales",
        "source": "Congreso de la República",
        "status": "Vigente",
    },
    {
        "title": "Constitución Política del Perú - Régimen Económico",
        "legal_area": "Constitucional",
        "subarea": "Régimen Económico",
        "source": "Congreso de la República",
        "status": "Vigente",
    },
    {
        "title": "Constitución Política del Perú - Organización del Estado",
        "legal_area": "Constitucional",
        "subarea": "Organización del Estado",
        "source": "Congreso de la República",
        "status": "Vigente",
    },
    {
        "title": "Ley Orgánica del Tribunal Constitucional",
        "legal_area": "Constitucional",
        "subarea": "Control Constitucional",
        "source": "Tribunal Constitucional",
        "status": "Vigente",
    },
    {
        "title": "Código Procesal Constitucional",
        "legal_area": "Constitucional",
        "subarea": "Garantías Constitucionales",
        "source": "Ministerio de Justicia y Derechos Humanos",
        "status": "Vigente",
    },
    {
        "title": "Ley Orgánica del Poder Judicial",
        "legal_area": "Constitucional",
        "subarea": "Administración de Justicia",
        "source": "Poder Judicial",
        "status": "Vigente",
    },
    {
        "title": "Ley Orgánica de Elecciones",
        "legal_area": "Constitucional",
        "subarea": "Régimen Electoral",
        "source": "Jurado Nacional de Elecciones",
        "status": "Vigente",
    },
    {
        "title": "Ley de Transparencia y Acceso a la Información Pública",
        "legal_area": "Constitucional",
        "subarea": "Acceso a la Información",
        "source": "Congreso de la República",
        "status": "Vigente",
    },
    {
        "title": "Ley de Protección de Datos Personales",
        "legal_area": "Constitucional",
        "subarea": "Privacidad y Datos Personales",
        "source": "Congreso de la República",
        "status": "Vigente",
    },
]

SUBAREA_BY_AREA = {
    "Constitucional": [
        "Derechos Fundamentales",
        "Garantías Constitucionales",
        "Control Constitucional",
        "Organización del Estado",
        "Régimen Económico",
        "Régimen Electoral",
        "Administración de Justicia",
        "Acceso a la Información",
        "Privacidad y Datos Personales",
    ],
}

TITLE_VARIANTS = [
    "{base}",
    "{base} - Texto actualizado",
    "{base} - Texto consolidado",
    "{base} - Compendio normativo",
    "{base} - Versión comentada",
    "{base} - Texto sistematizado",
]

RELATION_TYPES = [
    "cites",
    "amended_by",
    "repealed_by",
]


def build_title_variant(base_title: str) -> str:
    template = random.choice(TITLE_VARIANTS)
    return template.format(base=base_title)


def generate_effective_date() -> date:
    return date.today() - timedelta(days=random.randint(180, 9000))


def generate_fake_documents(count: int = 40) -> list[Document]:
    now = datetime.now(timezone.utc)
    documents: list[Document] = []

    # Aseguramos que la Constitución tenga varias apariciones fuertes
    weighted_templates = DOCUMENT_TEMPLATES + [
        DOCUMENT_TEMPLATES[0],
        DOCUMENT_TEMPLATES[0],
        DOCUMENT_TEMPLATES[1],
        DOCUMENT_TEMPLATES[2],
        DOCUMENT_TEMPLATES[3],
    ]

    for index in range(count):
        template = random.choice(weighted_templates)
        legal_area = template["legal_area"]

        document = Document(
            document_id=uuid.uuid4(),
            title=build_title_variant(template["title"]),
            jurisdiction="Perú",
            legal_area=legal_area,
            subarea=template["subarea"]
            if template["subarea"]
            else random.choice(SUBAREA_BY_AREA[legal_area]),
            source=template["source"]
            if template["source"]
            else random.choice(PERU_CONSTITUTIONAL_SOURCES),
            status=template["status"],
            version=random.randint(1, 6),
            effective_date=generate_effective_date(),
            language="es",
            s3_key=BASE_S3_KEY,
            user_id=None,
            created_at=now - timedelta(days=index),
            updated_at=now - timedelta(days=random.randint(0, 90)),
        )
        documents.append(document)

    return documents


def generate_document_relations(documents: list[Document]) -> list[DocumentRelation]:
    relations: list[DocumentRelation] = []

    constitution_docs = [
        doc for doc in documents if "Constitución Política del Perú" in doc.title
    ]
    other_docs = [
        doc for doc in documents if "Constitución Política del Perú" not in doc.title
    ]

    if not constitution_docs:
        return relations

    base_constitution = constitution_docs[0]

    # Normas relacionadas citan o desarrollan la Constitución
    for doc in other_docs[: min(len(other_docs), 18)]:
        relation_type = random.choice(["cites", "amended_by"])
        relations.append(
            DocumentRelation(
                document_id=doc.document_id,
                related_doc_id=base_constitution.document_id,
                relation_type=relation_type,
            )
        )

    # Relaciones entre variantes de la propia Constitución
    for doc in constitution_docs[1:]:
        relation_type = random.choice(["cites", "amended_by"])
        relations.append(
            DocumentRelation(
                document_id=doc.document_id,
                related_doc_id=base_constitution.document_id,
                relation_type=relation_type,
            )
        )

    # Evitar duplicados exactos
    unique_relations: dict[tuple[uuid.UUID, uuid.UUID, str], DocumentRelation] = {}
    for relation in relations:
        key = (
            relation.document_id,
            relation.related_doc_id,
            relation.relation_type,
        )
        unique_relations[key] = relation

    return list(unique_relations.values())


def run_seed() -> None:
    logger.info("--- INICIANDO SEED CONSTITUCIONAL DEL PERÚ ---")
    session = get_session()

    if session is None:
        logger.error("No se pudo obtener la sesión de la base de datos.")
        return

    try:
        logger.warning("Eliminando relaciones de documentos existentes...")
        session.query(DocumentRelation).delete()

        logger.warning("Eliminando documentos existentes...")
        session.query(Document).delete()

        logger.info("Generando documentos constitucionales de prueba...")
        fake_docs = generate_fake_documents(40)

        session.add_all(fake_docs)
        session.flush()  # necesario para asegurar IDs antes de relaciones

        fake_relations = generate_document_relations(fake_docs)
        session.add_all(fake_relations)

        session.commit()

        total_documents = session.query(Document).count()
        total_relations = session.query(DocumentRelation).count()

        logger.info(f"Éxito: se inyectaron {len(fake_docs)} documentos.")
        logger.info(f"Éxito: se inyectaron {len(fake_relations)} relaciones.")
        logger.info(f"Total actual en documents: {total_documents}")
        logger.info(f"Total actual en document_relations: {total_relations}")

    except Exception as error:
        session.rollback()
        logger.exception(f"Error durante el seeding: {error}")

    finally:
        session.close()
        logger.info("--- FIN DEL SEED ---")


if __name__ == "__main__":
    run_seed()