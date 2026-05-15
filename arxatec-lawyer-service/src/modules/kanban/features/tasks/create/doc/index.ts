/**
 * Delete Task
 * @openapi
 * /lawyers/kanban/tasks/{id}:
 *   delete:
 *     tags:
 *       - Kanban - Tasks
 *     summary: Eliminar una tarea del abogado autenticado
 *     description: Elimina una tarea específica perteneciente al abogado autenticado. Si la tarea no existe o no pertenece al usuario, se devuelve un error 404.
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
 *     responses:
 *       '200':
 *         description: Tarea eliminada exitosamente
 *         content:
 *           application/json:
 *             example:
 *               status: 200
 *               message: "OK"
 *               description: "Tarea eliminada exitosamente"
 *               timestamp: "2025-11-08T16:00:00.000Z"
 *               path: "/api/v1/lawyers/kanban/tasks/{id}"
 *               data:
 *                 message: "Tarea eliminada exitosamente"
 *       '400':
 *         description: ID inválido o formato incorrecto
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: El abogado autenticado es requerido
 *       '404':
 *         description: Tarea no encontrada
 *       '500':
 *         description: Error interno del servidor
 */
