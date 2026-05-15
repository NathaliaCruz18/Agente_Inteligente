/**
 * Edit user profile
 * @openapi
 * /profile:
 *   patch:
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - User
 *     summary: "Edit user profile"
 *     description: "Permite al usuario autenticado actualizar su perfil (nombre, apellido, teléfono, fecha de nacimiento, género, contraseña)."
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               profile_image: { type: string, format: binary }
 *               first_name: { type: string, minLength: 2, maxLength: 50, example: "Juan" }
 *               last_name: { type: string, minLength: 2, maxLength: 50, example: "Pérez" }
 *               phone: { type: string, minLength: 9, maxLength: 20, example: "+51 987654321" }
 *               birth_date: { type: string, format: date, example: "1995-06-15" }
 *               gender: { type: string, enum: [male, female, unspecified], example: "male" }
 *               password: { type: string, minLength: 8, example: "nuevaPassword123" }
 *               confirm_password: { type: string, minLength: 8, example: "nuevaPassword123" }
 *     responses:
 *       '200': { description: "Perfil actualizado correctamente" }
 *       '400': { description: "Errores de validación" }
 *       '401': { description: "Unauthorized" }
 *       '500': { description: "Error interno del servidor" }
 */
