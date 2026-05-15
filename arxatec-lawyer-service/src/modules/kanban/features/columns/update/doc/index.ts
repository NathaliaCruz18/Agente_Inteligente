/**
 * Update Column
 * @openapi
 * /lawyers/kanban/columns/{id}:
 *   patch:
 *     tags:
 *       - Kanban - Columns
 *     summary: Actualizar una columna del tablero Kanban del abogado autenticado
 *     description: Permite actualizar el título o posición de una columna perteneciente al abogado autenticado. Si se cambia la posición, las columnas afectadas se reordenan automáticamente.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la columna a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 60
 *                 example: "En progreso"
 *               position:
 *                 type: integer
 *                 minimum: 0
 *                 example: 2
 *     responses:
 *       '200':
 *         description: Columna actualizada correctamente
 *         content:
 *           application/json:
 *             example:
 *               status: 200
 *               message: "OK"
 *               description: "Columna actualizada correctamente"
 *               timestamp: "2025-11-08T14:30:00.000Z"
 *               path: "/api/v1/lawyers/kanban/columns/{id}"
 *               data:
 *                 message: "Columna actualizada correctamente"
 *       '400':
 *         description: Datos inválidos en la solicitud
 *       '401':
 *         description: No autorizado
 *       '404':
 *         description: Columna no encontrada
 *       '500':
 *         description: Error interno del servidor
 */
