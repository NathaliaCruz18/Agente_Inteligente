interface BuildAssistantIngestPayloadParams {
  fileId: string;
  fileKey: string;
  fileName: string;
  mimeType: string;
  workspaceId: string;
  caseId?: string;
  folderId?: string;
}

interface AssistantIngestPayload {
  case_id?: string;
  workspace_id: string;
  file_id: string;
  folder_id?: string;
  file_name: string;
  mime_type: string;
  file_key: string;
}

export function buildAssistantIngestPayload(
  params: BuildAssistantIngestPayloadParams,
): AssistantIngestPayload {
  return {
    case_id: params.caseId,
    workspace_id: params.workspaceId,
    file_id: params.fileId,
    folder_id: params.folderId,
    file_name: params.fileName,
    mime_type: params.mimeType,
    file_key: params.fileKey,
  };
}
