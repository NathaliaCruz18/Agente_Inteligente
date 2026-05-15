from pydantic import BaseModel


class FilesModel(BaseModel):
    case_id: str | None
    workspace_id: str
    file_id: str
    folder_id: str | None
    file_name: str
    chunk_index: int
    mime_type: str
    page: int | None
