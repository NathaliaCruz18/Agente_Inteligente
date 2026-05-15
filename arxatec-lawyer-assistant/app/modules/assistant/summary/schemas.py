from pydantic import BaseModel, ConfigDict, Field

from app.storage.files.v1.model import FilesModel


class Case(BaseModel):
    """Legal case or matter."""

    title: str = Field(..., description="Case title")
    description: str | None = Field(None, description="Case description")
    urgency: str | None = Field(None, description="Urgency level")
    category: str | None = Field(None, description="Case category")
    status: str | None = Field(None, description="Current status")
    reference_code: str | None = Field(None, description="Reference code")
    created_at: str | None = Field(None, description="Creation date (ISO)")


class Lawyer(BaseModel):
    """Assigned lawyer data."""

    full_name: str = Field(..., description="Full name")
    email: str | None = Field(None, description="Email address")
    phone: str | None = Field(None, description="Phone number")
    gender: str | None = Field(None, description="Gender")
    speciality: str | None = Field(None, description="Specialty")
    experience: int | None = Field(None, description="Years of experience")
    biography: str | None = Field(None, description="Biography")
    linkedin: str | None = Field(None, description="LinkedIn profile URL")
    address: str | None = Field(None, description="Address")


class Client(BaseModel):
    """Client data."""

    full_name: str = Field(..., description="Full name")
    dni: str | None = Field(None, description="ID document number")
    email: str | None = Field(None, description="Email address")
    phone: str | None = Field(None, description="Phone number")


class Event(BaseModel):
    """Timeline event or appointment."""

    title: str = Field(..., description="Event title")
    description: str | None = Field(None, description="Description")
    start_date: str | None = Field(None, description="Start date/time (ISO)")
    end_date: str | None = Field(None, description="End date/time (ISO)")
    location: str | None = Field(None, description="Location")


class Note(BaseModel):
    """Note associated with the case."""

    title: str | None = Field(None, description="Note title")
    content: str = Field(..., description="Note content")


class Task(BaseModel):
    """Pending or completed task."""

    title: str = Field(..., description="Task title")
    description: str | None = Field(None, description="Description")


class SummaryRequest(BaseModel):
    """Request body for generating an executive summary for a legal case."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "workspace_id": "workspace_xyz789",
                "case_id": "case_001",
                "case_detail": {
                    "title": "Labor claim - Wrongful dismissal",
                    "description": "Claim for unfair dismissal",
                    "status": "In progress",
                    "urgency": "High",
                },
                "tasks": [
                    {
                        "title": "Submit documentation",
                        "description": "Provide payslips and contract",
                    },
                ],
                "notes": [],
                "events": [],
            }
        }
    )

    workspace_id: str = Field(..., description="Workspace ID")
    case_id: str = Field(..., description="Case/matter ID")
    lawyer: Lawyer | None = Field(None, description="Lawyer data (context)")
    client: Client | None = Field(None, description="Client data (context)")
    case_detail: Case | None = Field(None, description="Case detail (context)")
    tasks: list[Task] = Field(default_factory=list, description="Case tasks")
    notes: list[Note] = Field(default_factory=list, description="Case notes")
    events: list[Event] = Field(default_factory=list, description="Events/timeline")


class FileChunkMetadata(FilesModel):
    """Metadata stored for each chunk in the files vector store."""

    id: str = Field(..., alias="_id")


class FileChunkDocument(BaseModel):
    """A vector-store chunk with normalized metadata."""

    metadata: FileChunkMetadata
    page_content: str


class SummaryResponse(BaseModel):
    """Response with the generated executive summary and traceability data."""

    summary: str = Field(..., description="Executive summary for the lawyer")
    total_chunks: int = Field(..., description="Total retrieved chunks for the case")
    important_chunks: int = Field(
        ..., description="Chunks considered important for summarization"
    )
