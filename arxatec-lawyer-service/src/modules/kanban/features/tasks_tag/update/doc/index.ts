/**
 * Update Task
 * @openapi
 * /lawyers/kanban/tasks/{id}:
 *   patch:
 *     tags:
 *       - Kanban - Tasks
 *     summary: Actualizar una tarea del abogado autenticado
 *     description: Permite modificar los campos de una tarea existente del abogado autenticado. Solo se actualizan los campos enviados en el cuerpo de la solicitud.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de la tarea a actualizar
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Revisar contrato actualizado"
 *               description:
 *                 type: string
 *                 example: "Contrato con observaciones corregidas"
 *               start_date:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-11-08T10:00:00.000Z"
 *               due_date:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-11-10T18:00:00.000Z"
 *     responses:
 *       '200':
 *         description: Tarea actualizada exitosamente
 *         content:
 *           application/json:
 *             example:
 *               status: 200
 *               message: "OK"
 *               description: "Tarea actualizada exitosamente"
 *               timestamp: "2025-11-08T17:00:00.000Z"
 *               path: "/api/v1/lawyers/kanban/tasks/{id}"
 *               data:
 *                 message: "Tarea actualizada exitosamente"
 *       '400':
 *         description: Datos inválidos o formato incorrecto
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: El abogado autenticado es requerido
 *       '404':
 *         description: Tarea no encontrada
 *       '500':
 *         description: Error interno del servidor
 */
