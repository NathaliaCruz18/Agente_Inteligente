/**
 * Create custom field for external client
 * @openapi
 * /{workspace_id}/external-clients/{id}/custom-fields:
 *   post:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - External clients - Custom fields
 *     summary: Create custom field
 *     parameters:
 *       - in: path
 *         name: workspace_id
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               type: { type: string, enum: [text, number, date, checkbox, checklist] }
 *               title: { type: string, maxLength: 60 }
 *               description: { type: string, maxLength: 160 }
 *               value: { type: string, maxLength: 500, nullable: true }
 *     responses:
 *       '201':
 *         description: Created
 *       '404':
 *         description: External client not found
 *       '409':
 *         description: Duplicate title for this client
 */
