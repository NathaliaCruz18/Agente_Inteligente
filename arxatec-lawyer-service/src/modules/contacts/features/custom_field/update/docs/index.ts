/**
 * Update custom field
 * @openapi
 * /{workspace_id}/external-clients/{id}/custom-fields/{field_id}:
 *   put:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - External clients - Custom fields
 *     summary: Update custom field
 *     responses:
 *       '200':
 *         description: Updated
 *       '404':
 *         description: Not found
 *       '409':
 *         description: Duplicate title
 */
