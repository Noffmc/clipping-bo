# 🤖 Clipping Bot

Bot de Discord para campañas de creadores de contenido en Instagram, TikTok y YouTube.

## 🚀 Características

- ✅ Registro y verificación de cuentas sociales
- ✅ Gestión de publicaciones y clips
- ✅ Sistema de pagos (PayPal, Transferencia, Bitcoin)
- ✅ Estadísticas y campañas
- ✅ Sistema de puntos y logros
- ✅ Comandos administrativos

## 📋 Comandos Principales

### Registro y Verificación
- `/cuenta-instagram [link]` - Registra cuenta de Instagram
- `/cuenta-tiktok [link]` - Registra cuenta de TikTok
- `/cuenta-youtube [link]` - Registra canal de YouTube
- `/verificar-instagram` - Verifica cuenta de Instagram
- `/verificar-tiktok` - Verifica cuenta de TikTok
- `/verificar-youtube` - Verifica canal de YouTube
- `/estado-verificacion` - Muestra estado de verificación

### Gestión de Publicaciones
- `/subir-post [plataforma] [link]` - Registra clip/post
- `/mis-videos` - Lista de publicaciones registradas
- `/eliminar-video [ID]` - Borra un clip subido
- `/ranking` - Muestra top de editores
- `/ranking-completo` - Ranking global

### Pagos y Métodos de Cobro
- `/info-pagos` - Muestra métodos disponibles
- `/pago-paypal [email]` - Registra cuenta PayPal
- `/pago-transferencia [IBAN]` - Registra cuenta bancaria
- `/pago-bitcoin [wallet]` - Registra billetera BTC
- `/mi-metodo-pago` - Consulta método de cobro actual

### Estadísticas y Campañas
- `/estadisticas-personales` - Muestra tus estadísticas
- `/estado-campaña` - Muestra progreso en campañas
- `/mis-campañas` - Lista campañas activas

### Comandos Administrativos
- `/admin-crear-campaña` - Crea nueva campaña (admin)
- `/admin-broadcast [mensaje]` - Envía mensaje global (admin)
- `/backup` - Guarda base de datos (admin)
- `/restore` - Restaura base de datos (admin)

### Otros
- `/logros` - Muestra insignias desbloqueadas
- `/ayuda` - Muestra guía completa de comandos
- `/soporte` - Abre ticket de ayuda

## 🛠️ Tecnologías

- **Node.js** - Runtime
- **Discord.js v14** - Framework del bot
- **MongoDB** - Base de datos
- **Mongoose** - ODM para MongoDB

## 🚀 Deployment

Este bot está configurado para desplegarse en Railway con MongoDB Atlas.

### Variables de Entorno Requeridas:
- `DISCORD_TOKEN` - Token del bot de Discord
- `CLIENT_ID` - ID de la aplicación de Discord
- `GUILD_ID` - ID del servidor de Discord
- `MONGODB_URI` - Connection string de MongoDB

## 📄 Licencia

MIT License