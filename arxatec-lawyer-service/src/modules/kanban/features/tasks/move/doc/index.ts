/**
 * Move Task
 * @openapi
 * /lawyers/kanban/tasks/{id}/move:
 *   patch:
 *     tags:
 *       - Kanban - Tasks
 *     summary: Mover una tarea a otra columna o posición
 *     description: Permite reordenar o mover una tarea dentro del tablero Kanban del abogado autenticado. Si se cambia de columna, también se actualiza el estado de la tarea según el título de la columna destino.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de la tarea a mover
 *         schema:
 *           type: string
 *           format: uuid
 *           example: "ab67a8a4-96b3-45de-b7c2-d9f4a520ea39"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - column_id
 *               - position
 *             properties:
 *               column_id:
 *                 type: string
 *                 format: uuid
 *                 description: ID de la columna destino
 *                 example: "c93a48d2-41a4-4d73-bb09-8edb7f258a9a"
 *               position:
 *                 type: integer
 *                 minimum: 0
 *                 description: Nueva posición dentro de la columna
 *                 example: 2
 *     responses:
 *       '200':
 *         description: Tarea movida correctamente
 *         content:
 *           application/json:
 *             example:
 *               status: 200
 *               message: "OK"
 *               description: "Tarea movida correctamente"
 *               timestamp: "2025-11-08T15:00:00.000Z"
 *               path: "/api/v1/lawyers/kanban/tasks/{id}/move"
 *               data:
 *                 id: "ab67a8a4-96b3-45de-b7c2-d9f4a520ea39"
 *                 message: "Tarea movida correctamente"
 *       '400':
 *         description: Parámetros inválidos o posición no válida
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: El abogado autenticado no tiene permiso para mover esta tarea
 *       '404':
 *         description: Tarea o columna no encontrada
 *       '500':
 *         description: Error interno del servidor
 */
