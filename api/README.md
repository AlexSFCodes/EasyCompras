# Primer módulo de NestJS en EasyCompras

NestJS resuelve las dependencias que declaras en `@Module()`. Puedes elegir cómo organizar las carpetas. Aquí `auth` maneja las rutas y las credenciales, y `users` guarda y busca usuarios. `UsersModule` exporta `UsersService`, y `AuthModule` importa `UsersModule` para poder recibir ese servicio en el constructor de `AuthService`.

## Sigue una solicitud de registro

1. [auth.controller.ts](src/auth/auth.controller.ts) combina `@Controller('auth')` y `@Post('register')` para atender `POST /auth/register`.
2. [credentials.dto.ts](src/auth/dto/credentials.dto.ts) declara los campos `email` y `password`. El `ValidationPipe` configurado en [main.ts](src/main.ts) normaliza el correo y valida el cuerpo antes de llamar al controlador.
3. [auth.service.ts](src/auth/auth.service.ts) genera el hash de la contraseña y llama a `UsersService`.
4. [users.service.ts](src/users/users.service.ts) crea un ID, inserta el usuario en SQLite y devuelve `{ id, email }`. La entidad [User](src/users/user.entity.ts) contiene el hash para uso interno.

El inicio de sesión recorre las mismas capas. `AuthService` consulta el usuario por correo, verifica la contraseña y devuelve un JWT de 15 minutos en `accessToken`.

## Ejecuta la API

Desde la raíz del repositorio, en PowerShell con Node.js 24, instala las dependencias y genera la clave local en `api/.env` una sola vez.

```powershell
npm.cmd --prefix api ci
if (!(Test-Path api/.env)) {
  node -e "const { randomBytes } = require('node:crypto'); require('node:fs').writeFileSync('api/.env', 'JWT_SECRET=' + randomBytes(32).toString('hex') + '\n', { flag: 'wx' })"
}
npm.cmd --prefix api run start:dev
```

La API crea `api/data/easycompras.sqlite` al iniciar. Puedes elegir otro archivo con `DATABASE_PATH`. Git ignora el `.env` y la carpeta de datos local.

En otra terminal de PowerShell, registra el usuario de ejemplo y luego inicia sesión.

```powershell
$body = @{ email = 'ana@example.com'; password = 'Mi frase de ejemplo 2026' } | ConvertTo-Json
Invoke-RestMethod http://localhost:3000/auth/register -Method Post -ContentType 'application/json' -Body $body
Invoke-RestMethod http://localhost:3000/auth/login -Method Post -ContentType 'application/json' -Body $body
```

| Ruta | Respuesta correcta | Errores |
|---|---|---|
| `POST /auth/register` | `201` con `id` y `email` | `400` datos inválidos, `409` correo duplicado |
| `POST /auth/login` | `200` con `accessToken` | `400` datos inválidos, `401` credenciales incorrectas |

La contraseña de este ejemplo debe tener entre 15 y 128 caracteres. La API valida el formato del correo. La verificación de que el usuario controla ese correo queda fuera de este ejemplo.

Lecturas de NestJS para seguir el código. [Módulos](https://docs.nestjs.com/modules), [controladores](https://docs.nestjs.com/controllers) y [validación](https://docs.nestjs.com/techniques/validation).
