/**
 * Redirect a Microsoft (OAuth2 / Entra ID)
 * @openapi
 * /auth/login/microsoft:
 *   get:
 *     tags: [Auth]
 *     summary: "Redirige a Microsoft para autenticación"
 *     description: "Inicia el flujo OAuth con Microsoft (redirect → callback)."
 *     responses:
 *       302:
 *         description: "Redirección a Microsoft"
 */
