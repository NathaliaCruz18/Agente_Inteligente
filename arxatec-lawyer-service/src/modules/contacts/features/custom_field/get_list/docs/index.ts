/**
 * List custom fields for external client
 * @openapi
 * /{workspace_id}/external-clients/{id}/custom-fields:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - External clients - Custom fields
 *     summary: List custom fields
 *     responses:
 *       '200':
 *         description: OK
 *       '404':
 *         description: External client not found
 */
