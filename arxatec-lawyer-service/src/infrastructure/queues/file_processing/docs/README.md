# Cola de procesamiento de archivos (`file_processing`)

Este módulo implementa el **procesamiento asíncrono** de archivos subidos al sistema: extracción de texto (transcripción), ingesta en el servicio de asistente (embeddings y tareas relacionadas), actualización del estado en base de datos, notificaciones al usuario y eventos en tiempo real vía WebSocket.

La implementación usa **BullMQ** sobre Redis: una cola nombrada `file-processing` y un **worker** que ejecuta el job `process-file`.

## Punto de entrada y arranque

- **Encolado**: `enqueueFileProcessing` en `src/modules/documents/shared/domain/file_processing.helper.ts`. Crea una notificación (`file_processing`), construye `FileProcessingJobData` y llama a `fileProcessingQueue.add(...)` con `jobId` estable (`process-file-{fileId}`) para evitar duplicados por archivo.
- **Worker**: `initFileProcessingWorker()` en `core/worker/index.ts`, invocado desde `src/server.ts` al arrancar el servidor.

## Estructura del directorio

| Ruta                                 | Rol                                                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `index.ts`                           | Reexporta constantes, tipos y `core`.                                                                   |
| `constants/index.ts`                 | Nombres de cola, job, etapas, estados, fuentes de archivo, eventos de socket.                           |
| `types/index.ts`                     | `FileProcessingJobData`, `ProcessingMetadata`, `StageRecord`, metadatos de notificación.                |
| `core/queue/index.ts`                | Instancia `Queue` de BullMQ (reintentos, backoff exponencial, TTL de jobs completados/fallidos).        |
| `core/worker/index.ts`               | `Worker` con `processFile`: orquesta etapas, persistencia y manejo de errores finales.                  |
| `core/repository/index.ts`           | Prisma: `updateFileProcessing`, `createFileProcessingNotification`, `updateFileProcessingNotification`. |
| `services/transcription/index.ts`    | Descarga desde storage, extracción de texto, guardado de transcripción.                                 |
| `services/assistant_ingest/index.ts` | POST al asistente `/files/ingest` y actualización de etapas según la respuesta.                         |
| `services/persistence/index.ts`      | Construye metadata, actualiza archivo, emite socket, actualiza notificación (best-effort).              |
| `helpers/stages/index.ts`            | `buildInitialStages`, `updateStage` (timestamps y mensajes por etapa).                                  |
| `helpers/progress/index.ts`          | `calculateProgress` (pesos distintos con/sin `caseId`).                                                 |
| `helpers/socket/index.ts`            | Sala `workspace:{workspaceId}:file-processing` y eventos `FILE_PROCESSING_*`.                           |
| `helpers/text_document/index.ts`     | `isAssistantIngestTextDocument` (MIME/extensiones elegibles para transcripción e ingesta).              |
| `helpers/assistant_payload/index.ts` | `buildAssistantIngestPayload` para el body del asistente.                                               |
| `helpers/stream/index.ts`            | `streamToBuffer` para leer el stream de S3 (u otro origen) en memoria.                                  |

## Datos del job (`FileProcessingJobData`)

Campos relevantes que recibe el worker:

- `fileId`, `fileKey`, `fileName`, `mimeType`: identificación y lectura del archivo.
- `workspaceId`, `userId`: contexto multi-tenant y receptor de notificaciones.
- `caseId`, `folderId` (opcionales): si hay `caseId`, las etapas **entidades** y **línea de tiempo** participan del flujo (no se marcan como omitidas desde el inicio).
- `module`: módulo de archivos (`ModuleFiles`); va en el payload del job aunque el worker actual no lo usa directamente en la lógica mostrada aquí.
- `source`: origen del archivo (`local`, `google_drive`, `one_drive`; por defecto `local`).
- `notificationId`: id de la notificación creada al encolar; el worker la actualiza de forma **best-effort** (errores silenciados en `safeUpdateFileProcessingNotification`).

## Etapas de procesamiento

Definidas en `FILE_PROCESSING_STAGES`:

1. **queued** — Ya completada al iniciar el job en el worker (mensaje de archivo encolado).
2. **transcription** — Extracción de texto y persistencia en transcripción del documento (solo documentos considerados “de texto” por `isAssistantIngestTextDocument`).
3. **embedding** — Ingesta en el asistente (HTTP); en la práctica agrupa la parte de vectorización/ingesta del lado del servicio externo.
4. **entities** — Solo si existe `caseId`: resultado según `entities_sync_ok` en la respuesta del asistente.
5. **timeline** — Solo si existe `caseId`: resultado según `timeline_sync_ok`.
6. **sync** — Cierre del flujo; se marca completada con mensaje de sincronización exitosa.

Cada etapa en `ProcessingMetadata.stages` es un `StageRecord` con `status` (`pending`, `processing`, `completed`, `failed`, `skipped`), timestamps opcionales y mensajes / advertencias / errores.

### Documentos no aptos para texto

Si el MIME o la extensión no califican (p. ej. imágenes, vídeo), **transcripción** e **ingesta al asistente** se marcan como **skipped** con mensajes definidos en `FILE_PROCESSING_WORKER_MESSAGES`. Las etapas **entities** y **timeline** también se omiten en ese caso cuando aplicarían.

Tipos considerados: prefijo `text/*`, PDF, Word, PowerPoint y extensiones `.txt`, `.pdf`, `.doc`, `.docx`, `.ppt`, `.pptx` (ver `helpers/text_document/index.ts`).

## Flujo detallado del worker

1. Construye etapas iniciales (`buildInitialStages`) según `hasCaseId`.
2. Pasa **transcription** a `processing` y llama a `persistAndEmitFileProcessingStatus` (estado global `processing`, notificación + socket de estado).
3. Ejecuta `handleTranscriptionStage`: stream desde storage → buffer → `extractTextFromBuffer` → `saveTranscription` si hay texto; actualiza etapa a `completed`, `failed` o deja **skipped** si no aplica.
4. Marca **embedding** como `processing` y persiste progreso (`persistProcessingProgress`) + actualiza notificación (`safeUpdateFileProcessingNotification`).
5. Ejecuta `handleAssistantIngestStage`:
   - Si no es documento de texto: marca embedding/entities/timeline según corresponda como **skipped** y deja **sync** en `processing`, luego retorna.
   - Si sí: `POST /files/ingest` con token `x-assistant-token`, timeout 120s. Marca embedding **completed**; si hay caso, evalúa entidades y timeline con flags de respuesta; añade `warnings` del asistente si vienen en array.
6. Persiste progreso con etapa actual **sync**, actualiza notificación, marca **sync** como **completed**.
7. Estado final:
   - Si alguna etapa quedó en **failed** → `partially_completed`.
   - Si no → `completed`.
8. `persistAndEmitFileProcessingStatus` con `forceCompletedAt`, progreso 100% en estados terminal exitosos parciales/totales.

### Errores y reintentos

- La cola usa **3 intentos** con backoff exponencial (delay base 3s) y el worker usa el mismo número como referencia para el último intento.
- Si `handleAssistantIngestStage` lanza excepción y **no** es el último intento, se **re-lanza** el error para que BullMQ reintente.
- En el **último intento fallido**: se marcan etapas embedding (y si hay caso, entities y timeline) y sync como **failed** con mensajes del worker, se determina `failedStage` (la que siga en `processing` o sync), se persiste estado global **failed** con `error` y se vuelve a lanzar el error.

Transcripción: los fallos de extracción **no** lanzan al worker completo; la etapa queda en **failed** y se acumulan advertencias en el array `warnings`.

## Persistencia y modelo de datos

- **Archivo (`files`)**: `processing_status` y `processing_metadata` (JSON con etapas, progreso, avisos, error, fechas).
- **Notificaciones**: tipo `file_processing`; título y descripción según estado; metadata enriquecida con etapas, progreso, `source`, etc. Las actualizaciones desde el worker ante fallos de notificación no bloquean el flujo.

Estados globales (`FILE_PROCESSING_STATUSES`): `queued`, `processing`, `completed`, `partially_completed`, `failed`.

## Tiempo real (Socket.IO)

Sala por workspace: `workspace:{workspaceId}:file-processing`.

- `FILE_PROCESSING_STATUS`: cambios de estado significativos (incluye nombre de archivo, progreso, etapa actual, etapas, errores, advertencias).
- `FILE_PROCESSING_PROGRESS`: actualizaciones intermedias de progreso durante `processing`.

## Cola BullMQ (opciones por defecto)

- Nombre: `file-processing`.
- Job name al añadir: `process-file`.
- `attempts: 3`, backoff exponencial, `removeOnComplete` 24h, `removeOnFail` 7 días.
- Worker: `concurrency: 3`.

## Mensajes al usuario

Los textos legibles en etapas y notificaciones provienen de `src/constants/messages/infrastructure/queues` (p. ej. `FILE_PROCESSING_WORKER_MESSAGES`, títulos y descripciones de notificaciones). Mantener coherencia si se añaden etapas nuevas.

## Dependencias externas relevantes

- **AWS / storage**: `getFileStream(fileKey)` para la transcripción.
- **Dominio de documentos**: `extractTextFromBuffer`, `saveTranscription`.
- **Asistente**: cliente Axios configurado en `interceptors`, endpoint `/files/ingest`, cabecera `x-assistant-token` (`ASSISTANT_SYNC_TOKEN`).
- **Redis**: conexión BullMQ vía `getBullMQConnectionOptions()`.

## Referencia rápida de constantes

- Cola: `FILE_PROCESSING_QUEUE.NAME`
- Job: `FILE_PROCESSING_QUEUE_JOB.PROCESS_FILE`
- Eventos de cola (para observabilidad BullMQ): `FILE_PROCESSING_QUEUE_EVENTS`
- Fuentes: `FILE_SOURCES` (`local`, `google_drive`, `one_drive`)

Para ampliar el flujo (nueva etapa, otro tipo de archivo o otro servicio), el orden natural es: añadir la etapa en `FILE_PROCESSING_STAGES`, inicializarla en `buildInitialStages` (helpers y, si aplica, duplicado en `file_processing.helper.ts` para el estado previo al worker), ajustar pesos en `calculateProgress` y orquestar en `core/worker/index.ts` con los servicios correspondientes.
