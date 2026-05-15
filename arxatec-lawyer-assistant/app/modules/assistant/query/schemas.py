from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.constants.llm import GROQ_LLAMA_3_3_70B_VERSATILE
from app.storage.file_messages.v1.model import FileMessagesModel
from app.storage.files.v1.model import FilesModel
from app.storage.messages.v1.model import MessagesModel


class Case(BaseModel):
    title: str = Field(..., description="Case title")
    description: str | None = Field(None, description="Case description")
    urgency: str | None = Field(None, description="Urgency level")
    category: str | None = Field(None, description="Case category")
    status: str | None = Field(None, description="Current status")
    reference_code: str | None = Field(None, description="Reference code")
    created_at: str | None = Field(None, description="Creation date (ISO)")


class Lawyer(BaseModel):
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
    full_name: str = Field(..., description="Full name")
    dni: str | None = Field(None, description="ID document number")
    email: str | None = Field(None, description="Email address")
    phone: str | None = Field(None, description="Phone number")


class Event(BaseModel):
    title: str = Field(..., description="Event title")
    description: str | None = Field(None, description="Description")
    start_date: str | None = Field(None, description="Start date/time (ISO)")
    end_date: str | None = Field(None, description="End date/time (ISO)")
    location: str | None = Field(None, description="Location")


class Note(BaseModel):
    title: str | None = Field(None, description="Note title")
    content: str = Field(..., description="Note content")


class Task(BaseModel):
    title: str = Field(..., description="Task title")
    description: str | None = Field(None, description="Description")


LLMProvider = Literal["groq"]


class QueryRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "question": "What is the status of the case and what tasks are pending?",
                "conversation_id": "conv_abc123",
                "workspace_id": "workspace_xyz789",
                "case_id": "case_001",
                "provider": "groq",
                "model": GROQ_LLAMA_3_3_70B_VERSATILE,
            }
        }
    )

    question: str = Field(..., description="Natural-language question")
    conversation_id: str = Field(..., description="Conversation ID")
    workspace_id: str = Field(..., description="Workspace ID")

    provider: LLMProvider = Field(default="groq", description="LLM provider")
    model: str = Field(
        default=GROQ_LLAMA_3_3_70B_VERSATILE,
        description="LLM model",
    )

    case_id: str | None = Field(None, description="Case/matter ID")
    lawyer: Lawyer | None = Field(None, description="Lawyer data")
    client: Client | None = Field(None, description="Client data")
    case_detail: Case | None = Field(None, description="Case detail")
    tasks: list[Task] | None = Field(None, description="Case tasks")
    notes: list[Note] | None = Field(None, description="Case notes")
    events: list[Event] | None = Field(None, description="Events/timeline")


class QueryResponse(BaseModel):
    answer: str


class FileMetadata(FilesModel):
    id: str = Field(..., alias="_id")
    collection_name: str = Field(..., alias="_collection_name")


class FileDocument(BaseModel):
    metadata: FileMetadata
    page_content: str


class MessageMetadata(MessagesModel):
    id: str = Field(..., alias="_id")
    collection_name: str = Field(..., alias="_collection_name")


class MessageDocument(BaseModel):
    metadata: MessageMetadata
    page_content: str


class FileMessageMetadata(FileMessagesModel):
    id: str = Field(..., alias="_id")
    collection_name: str = Field(..., alias="_collection_name")


class FileMessageDocument(BaseModel):
    metadata: FileMessageMetadata
    page_content: str