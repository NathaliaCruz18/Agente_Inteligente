/**
 * Perfil tras login Microsoft (cookie JWT)
 * @openapi
 * /auth/login/microsoft/me:
 *   get:
 *     tags: [Auth]
 *     summary: "Perfil del usuario autenticado (Microsoft)"
 *     description: "Requiere cookie auth_token emitida en el callback de Microsoft."
 *     responses:
 *       200:
 *         description: "Perfil obtenido"
 *       401:
 *         description: "Unauthorized"
 */
