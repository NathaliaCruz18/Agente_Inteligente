/**
 * Get all Columns
 * @openapi
 * /lawyers/kanban/columns:
 *   get:
 *     tags:
 *       - Kanban - Columns
 *     summary: Obtener todas las columnas del abogado autenticado
 *     description: Retorna todas las columnas del tablero Kanban del abogado autenticado, incluyendo sus tareas ordenadas por posición. Soporta paginación opcional.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         description: Página actual (opcional)
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: limit
 *         in: query
 *         description: Número de columnas por página (opcional)
 *         required: false
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       '200':
 *         description: Lista de columnas del abogado autenticado
 *         content:
 *           application/json:
 *             example:
 *               status: 200
 *               message: "OK"
 *               description: "Columnas obtenidas correctamente."
 *               timestamp: "2025-11-08T15:00:00.000Z"
 *               path: "/api/v1/lawyers/kanban/columns"
 *               data:
 *                 columns:
 *                   - id: "col1"
 *                     title: "Pendiente"
 *                     position: 1
 *                     tasks:
 *                       - id: "task1"
 *                         title: "Revisar contrato"
 *                         description: "Contrato de arrendamiento"
 *                         status: "PENDING"
 *                         position: 1
 *                         due_date: "2025-11-15T00:00:00.000Z"
 *                       - id: "task2"
 *                         title: "Enviar documentos"
 *                         description: null
 *                         status: "IN_PROGRESS"
 *                         position: 2
 *                         due_date: null
 *                   - id: "col2"
 *                     title: "Completado"
 *                     position: 2
 *                     tasks: []
 *                 pagination:
 *                   totalItems: 5
 *                   totalPages: 1
 *                   currentPage: 1
 *                   pageSize: 10
 *                   hasNextPage: false
 *                   hasPrevPage: false
 *       '401':
 *         description: No autorizado
 *       '403':
 *         description: El abogado autenticado es requerido
 *       '500':
 *         description: Error interno del servidor
 */
