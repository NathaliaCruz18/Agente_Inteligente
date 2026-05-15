/**
 * Callback de Microsoft OAuth
 * @openapi
 * /auth/login/microsoft/callback:
 *   get:
 *     tags: [Auth]
 *     summary: "Callback de Microsoft"
 *     description: "Microsoft redirige aquí. Si es válido, se emite JWT en cookie auth_token y se redirige al frontend."
 *     responses:
 *       302:
 *         description: "Redirección al frontend"
 */
