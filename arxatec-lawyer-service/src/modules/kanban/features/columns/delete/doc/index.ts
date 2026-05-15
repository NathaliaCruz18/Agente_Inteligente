/**
 * Delete Column
 * @openapi
 * /lawyers/kanban/columns/{id}:
 *   delete:
 *     tags:
 *       - Kanban - Columns
 *     summary: Eliminar una columna del tablero Kanban del abogado autenticado
 *     description: Elimina una columna existente perteneciente al abogado autenticado. Si la columna no existe o no pertenece al abogado, se devuelve un error 404.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de la columna a eliminar
 *         schema:
 *           type: string
 *           format: uuid
 *           example: "5f8f8c44-1234-4c56-a890-9e4dcb8f0a77"
 *     responses:
 *       '200':
 *         description: Columna eliminada correctamente
 *         content:
 *           application/json:
 *             example:
 *               status: 200
 *               message: "OK"
 *               description: "Columna eliminada correctamente"
 *               timestamp: "2025-11-08T14:40:00.000Z"
 *               path: "/api/v1/lawyers/kanban/columns/{id}"
 *               data:
 *                 message: "Columna eliminada correctamente"
 *       '400':
 *         description: Parámetro inválido o formato incorrecto de UUID
 *       '401':
 *         description: No autorizado
 *       '404':
 *         description: Columna no encontrada o no pertenece al abogado autenticado
 *       '500':
 *         description: Error interno del servidor
 */
