/**
 * Delete task
 * @openapi
 * /kanban/tasks/{id}:
 *   delete:
 *     tags:
 *       - Kanban - Tasks
 *     summary: Eliminar una tarea del tablero Kanban
 *     description: >
 *       Elimina una tarea asociada al abogado autenticado.
 *       Las tareas están vinculadas a una columna (y por extensión, a un caso).
 *       Este endpoint solo elimina la tarea si pertenece al abogado autenticado.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de la tarea a eliminar
 *         schema:
 *           type: string
 *           format: uuid
 *           example: "6ce56617-cdbd-4236-ae00-b9f34e34b08b"
 *     responses:
 *       '200':
 *         description: Tarea eliminada exitosamente
 *         content:
 *           application/json:
 *             example:
 *               status: 200
 *               message: "OK"
 *               description: "Tarea eliminada correctamente."
 *               timestamp: "2025-11-06T22:10:00.000Z"
 *               path: "/kanban/tasks/6ce56617-cdbd-4236-ae00-b9f34e34b08b"
 *               data:
 *                 message: "Tarea eliminada correctamente"
 *       '404':
 *         description: Tarea no encontrada o no pertenece al abogado
 *       '401':
 *         description: No autorizado (token ausente o inválido)
 *       '500':
 *         description: Error interno del servidor
 */
