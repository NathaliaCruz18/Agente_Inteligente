/**
 * Get Task by ID
 * @openapi
 * /lawyers/kanban/tasks/{id}:
 *   get:
 *     tags:
 *       - Kanban - Tasks
 *     summary: Obtener una tarea específica del abogado autenticado
 *     description: Devuelve los detalles completos de una tarea, incluyendo su columna y caso asociado (si aplica).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la tarea a consultar
 *     responses:
 *       '200':
 *         description: Tarea obtenida correctamente
 *         content:
 *           application/json:
 *             example:
 *               status: 200
 *               message: "OK"
 *               description: "Tarea obtenida correctamente"
 *               timestamp: "2025-11-08T14:30:00.000Z"
 *               path: "/api/v1/lawyers/kanban/tasks/{id}"
 *               data:
 *                 id: "ae7e1a3f-51b1-46e0-aab2-3c52f9ecb6fa"
 *                 title: "Revisión de contrato"
 *                 description: "Analizar las cláusulas de confidencialidad"
 *                 status: "in_progress"
 *                 position: 2
 *                 due_date: "2025-11-10T00:00:00.000Z"
 *                 created_at: "2025-11-01T08:23:00.000Z"
 *                 updated_at: "2025-11-06T15:45:00.000Z"
 *                 column:
 *                   id: "9c51b6ac-84f7-4b41-b3a2-51307d257e9e"
 *                   title: "En progreso"
 *                   position: 2
 *                 case:
 *                   id: "cfa12c34-912e-47a4-85d3-33e59e1f0db7"
 *                   title: "Caso García vs López"
 *                   category: "Civil"
 *                   urgency: "Alta"
 *                   status: "open"
 *                   reference_code: "CIV-2025-032"
 *       '400':
 *         description: ID inválido o formato incorrecto
 *       '401':
 *         description: No autorizado
 *       '404':
 *         description: Tarea no encontrada
 *       '500':
 *         description: Error interno del servidor
 */
