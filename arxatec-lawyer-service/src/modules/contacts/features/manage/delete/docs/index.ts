/**
 * Delete (archive) external client and remove custom fields
 * @openapi
 * /cases/external-clients/delete/{id}:
 *   delete:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Cases - Associations - External Clients
 *     summary: "Delete external client"
 *     description: "Archiva el cliente, elimina sus campos personalizados y conserva las etiquetas del espacio de trabajo."
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: ID del cliente externo.
 *     responses:
 *       '200':
 *         description: "External client deleted (archived)"
 *       '400':
 *         description: "Bad Request (UUID inválido)"
 *       '401':
 *         description: "Unauthorized"
 *       '404':
 *         description: "Not Found"
 *       '500':
 *         description: "Internal Server Error"
 */
