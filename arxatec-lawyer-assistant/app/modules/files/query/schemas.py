from pydantic import BaseModel, ConfigDict, Field

from app.storage.files.v1.model import FilesModel


class QueryRequest(BaseModel):
    """Request body for querying a file."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "question": "What are the main obligations of the contractor?",
                "file_id": "file_abc",
                "workspace_id": "workspace_xyz",
            }
        }
    )

    question: str = Field(..., description="Natural-language question about the file")
    file_id: str = Field(..., description="ID of the ingested file")
    workspace_id: str = Field(..., description="Workspace ID")


class FileMetadata(FilesModel):
    id: str = Field(..., alias="_id")
    collection_name: str = Field(..., alias="_collection_name")


class FileDocument(BaseModel):
    metadata: FileMetadata
    page_content: str
