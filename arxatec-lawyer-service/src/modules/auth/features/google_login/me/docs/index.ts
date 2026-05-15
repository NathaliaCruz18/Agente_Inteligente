/**
 * Callback de Google (custom callback para responder JSON)
 * @openapi
 * /auth/login/google/callback:
 *   get:
 *     tags: [Auth]
 *     summary: "Callback de Google"
 *     description: "Google redirige aquí. Si es válido, se emite tu JWT y se responde con formato estándar."
 *     responses:
 *       200:
 *         description: "Login con Google exitoso"
 *       401:
 *         description: "Unauthorized"
 */
