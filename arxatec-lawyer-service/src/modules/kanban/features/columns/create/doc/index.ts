/**
 * Create Column
 * @openapi
 * /lawyers/kanban/columns:
 *   post:
 *     tags:
 *       - Kanban - Columns
 *     summary: Crear una nueva columna en el tablero Kanban del abogado autenticado
 *     description: Crea una columna asociada al abogado autenticado. La posición se asigna automáticamente de acuerdo al orden existente.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 60
 *                 example: "Pendiente"
 *     responses:
 *       '201':
 *         description: Columna creada correctamente
 *         content:
 *           application/json:
 *             example:
 *               status: 201
 *               message: "Created"
 *               description: "Columna creada correctamente"
 *               timestamp: "2025-11-08T14:30:00.000Z"
 *               path: "/api/v1/lawyers/kanban/columns"
 *               data:
 *                 message: "Columna creada correctamente"
 *       '400':
 *         description: Datos inválidos en la solicitud
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: El abogado autenticado es requerido
 *       '500':
 *         description: Error interno del servidor
 */
