/**
 * Redirect a Google (OIDC)
 * @openapi
 * /auth/login/google:
 *   get:
 *     tags: [Auth]
 *     summary: "Redirige a Google para autenticación"
 *     description: "Inicia el flujo OAuth con Google (redirect → callback)."
 *     responses:
 *       302:
 *         description: "Redirección a Google"
 */
