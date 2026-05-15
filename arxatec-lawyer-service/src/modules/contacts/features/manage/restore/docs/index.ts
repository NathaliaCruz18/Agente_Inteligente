/**
 * Restore external client
 * @openapi
 * /cases/external-clients/restore/{id}:
 *   patch:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Cases - Associations - External Clients
 *     summary: "Restore external client"
 *     description: "Restaura (des-archiva) un cliente externo del abogado autenticado."
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: ID del cliente externo.
 *     responses:
 *       '200':
 *         description: "External client restored"
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:      { type: number, example: 200 }
 *                 message:     { type: string, example: "OK" }
 *                 description: { type: string, example: "External client restored" }
 *                 timestamp:   { type: string, example: "2025-09-16T19:05:00.000Z" }
 *                 path:        { type: string, example: "/api/v1/cases/external-clients/restore/84ea6d2a-d171-48d0-af0f-74c8a5b2eb29" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     contact:
 *                       type: object
 *                       properties:
 *                         id: { type: string, format: uuid, example: "84ea6d2a-d171-48d0-af0f-74c8a5b2eb29" }
 *                         full_name: { type: string, example: "María López" }
 *                         phone: { type: string, example: "987654321" }
 *                         dni: { type: string, example: "12345678" }
 *                         email: { type: string, example: "maria@example.com" }
 *                         profile_image: { type: string, nullable: true, example: "https://bucket.s3.amazonaws.com/path/to/image.jpg" }
 *       '400':
 *         description: "Bad Request (UUID inválido)"
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:      { type: number, example: 400 }
 *                 message:     { type: string, example: "Bad Request" }
 *                 description: { type: string, example: "El ID del cliente externo debe tener formato UUID" }
 *                 timestamp:   { type: string, example: "2025-09-16T19:05:00.000Z" }
 *                 path:        { type: string, example: "/api/v1/cases/external-clients/restore/invalid" }
 *       '401':
 *         description: "Unauthorized (token inválido o no enviado)"
 *       '404':
 *         description: "Not Found (no existe o no pertenece al abogado)"
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:      { type: number, example: 404 }
 *                 message:     { type: string, example: "Not Found" }
 *                 description: { type: string, example: "Cliente externo no encontrado" }
 *                 timestamp:   { type: string, example: "2025-09-16T19:05:00.000Z" }
 *                 path:        { type: string, example: "/api/v1/cases/external-clients/restore/84ea6d2a-d171-48d0-af0f-74c8a5b2eb29" }
 *       '500':
 *         description: "Internal Server Error"
 */
