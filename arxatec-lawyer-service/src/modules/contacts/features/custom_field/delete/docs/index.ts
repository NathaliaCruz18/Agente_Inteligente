/**
 * Delete custom field
 * @openapi
 * /{workspace_id}/external-clients/{id}/custom-fields/{field_id}:
 *   delete:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - External clients - Custom fields
 *     summary: Delete custom field
 *     responses:
 *       '200':
 *         description: Deleted
 *       '404':
 *         description: Not found
 */
