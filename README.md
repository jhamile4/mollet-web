# Mollet Web

Frontend de **Mollet**, una billetera digital en soles. Consume la API REST de [Mollet](https://github.com/jhamile4/mollet) (Java 21 + Spring Boot).

> 🌐 **Demo en vivo:** [molletweb.vercel.app](https://molletweb.vercel.app) (la API está en el plan gratuito de Render: la primera carga puede tardar ~1 minuto).

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4 y React Router. Diseño hecho en Figma.

## Pantallas

- Inicio de sesión y registro (JWT).
- Panel principal: saldo, número de cuenta con botón de copiar, límite diario de S/ 500 con barra de uso y últimos movimientos.
- Recargar saldo (máximo S/ 5 000 por recarga).
- Transferir: formulario, confirmación y comprobante.
- Historial de movimientos con paginación.
- Panel de administrador (solo rol ADMIN): bloquear y desbloquear cuentas.
- Diseño responsive: barra lateral en escritorio y navegación inferior en móvil.

## Detalles técnicos

- **Sin cobros duplicados:** cada transferencia envía un header `Idempotency-Key` (UUID). Si la conexión falla y se reintenta, se reutiliza la misma clave y la API devuelve la transferencia original en vez de cobrar otra vez.
- **Errores claros:** los errores de la API (formato ProblemDetail) se traducen a mensajes para el usuario: saldo insuficiente, límite diario superado, cuenta no encontrada o bloqueada.
- **Sin CORS:** en desarrollo Vite reenvía `/api` a la API local; en producción lo hace `vercel.json`.

## Correr en local

1. Levanta la API de Mollet en `http://localhost:8080` (ver su README).
2. Instala las dependencias y levanta el frontend:

```bash
npm install
npm run dev
```

Abre http://localhost:5173. Para apuntar a otra API: `MOLLET_API=https://mollet-api.onrender.com npm run dev`.
