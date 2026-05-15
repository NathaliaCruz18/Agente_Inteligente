/**
 * Get events by case
 * @openapi
 * /calendar/case/{case_id}:
 *   get:
 *     tags: [Calendar]
 *     summary: Obtener eventos del calendario de un caso específico
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: case_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del caso
 *     responses:
 *       '200':
 *         description: Lista de eventos asociados al caso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status: { type: integer, example: 200 }
 *                 message: { type: string, example: OK }
 *                 path: { type: string, example: /calendar/events/case/uuid }
 *                 timestamp: { type: string, format: date-time }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id: { type: string, format: uuid }
 *                       title: { type: string }
 *                       description: { type: string, nullable: true }
 *                       start_date: { type: string, format: date-time }
 *                       end_date: { type: string, format: date-time }
 *                       location: { type: string, nullable: true }
 *                       reminder_minutes: { type: integer, nullable: true }
 *                       status: { type: string }
 *                       case:
 *                         type: object
 *                         properties:
 *                           id: { type: string, format: uuid }
 *                           title: { type: string }
 *                       lawyer:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           id: { type: string, format: uuid }
 *                           name: { type: string }
 *                       client:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           id: { type: string, format: uuid }
 *                           name: { type: string }
 *       '404': { description: Case not found }
 *       '500': { description: Internal Server Error }
 */
