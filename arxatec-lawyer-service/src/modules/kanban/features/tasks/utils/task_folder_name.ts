const SEP = ' - ';

export type TaskAttachmentsFolderNameParts = {
  taskTitle: string | null | undefined;
  columnTitle: string | null | undefined;
  spaceTitle: string | null | undefined;
};

/**
 * Nombre visible de la carpeta de adjuntos: taskTitle - columnTitle - spaceTitle.
 * Valores vacíos usan etiquetas cortas para mantener el patrón legible.
 */
export function buildTaskAttachmentsFolderName(parts: TaskAttachmentsFolderNameParts): string {
  const task =
    (parts.taskTitle?.trim() ?? '').length > 0 ? parts.taskTitle!.trim() : 'Sin título';
  const column =
    (parts.columnTitle?.trim() ?? '').length > 0 ? parts.columnTitle!.trim() : 'Columna';
  const space =
    (parts.spaceTitle?.trim() ?? '').length > 0 ? parts.spaceTitle!.trim() : 'Espacio';
  return `${task}${SEP}${column}${SEP}${space}`;
}

/** Si el nombre base ya existe en el mismo nivel, añade el id de la tarea (unicidad). */
export function taskAttachmentsFolderNameWithFallback(
  baseName: string,
  taskId: string,
  needsSuffix: boolean,
): string {
  return needsSuffix ? `${baseName} — ${taskId}` : baseName;
}
