# KBT Stats

Estadísticas de League of Legends del grupo KBT. El repositorio reúne dos proyectos que trabajan juntos:

- **KBT Stats** (`lol-stats/`): la web, con elos, winrates, campeones, dúos y funciones para los miembros. Está en https://kbt-team.vercel.app.
- **KBT Builds** (`desktop/`): app de escritorio para Windows que recomienda runas, hechizos y objetos durante la selección de campeón y la partida, con los datos de la web.

## Estado

En uso por el grupo y en desarrollo activo. La versión actual de KBT Builds es la 0.7.0.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Web | Next.js 16 (App Router), React 19 y JavaScript |
| Datos | Supabase (PostgreSQL y Storage), solo desde el servidor |
| Fuentes externas | API de Riot Games y Data Dragon |
| App de escritorio | Tauri 2, Rust, HTML, CSS y JavaScript sin framework |
| Despliegue | Vercel (web) y GitHub Actions con GitHub Releases (instalador) |

## Funcionalidades

**Web**

- Elo, historial de LP, winrate por modo, campeones más usados, dúos y últimas partidas.
- Aviso de quién está jugando en este momento y botón para buscar partidas nuevas.
- Cuentas de miembro con perfil, foto, objetivos, votos semanales, retos y predicciones.
- Apps dentro de la web: ruleta, parches, draft del grupo, álbum de logros, buscador, calendario, «¿Qué juego hoy?» y builds y runas.
- Panel de administración con gestión de grupos, jugadores y miembros, estado de la base de datos y copias de seguridad.
- Avisos y resumen semanal en Discord.
- Instalable como PWA, con página sin conexión.

**App de escritorio**

- Lee la selección de campeón y la partida en directo con las API locales del cliente de LoL.
- Aplica runas, hechizos y sets de objetos en el cliente.
- Recomienda campeones de tu propio repertorio.
- `Ctrl+X` muestra u oculta la ventana sobre el juego. También queda en la bandeja del sistema.

## Estructura

```text
.
├── .github/workflows/desktop.yml   Compila y publica el instalador
├── desktop/                        App KBT Builds
│   ├── src/                        Interfaz
│   └── src-tauri/                  Parte nativa en Rust y configuración de Tauri
└── lol-stats/                      Web KBT Stats
    ├── app/                        Página, componentes y estilos
    │   └── api/                    Rutas del servidor
    ├── lib/                        Riot, Supabase, sesiones y cálculos
    ├── public/                     Imágenes, vídeos y service worker
    ├── *.sql                       Tablas y columnas de Supabase
    └── vercel.json                 Tarea diaria de actualización
```

`lol-stats/` y `desktop/` no se deben mover ni renombrar: Vercel y GitHub Actions dependen de esas rutas.

## Puesta en marcha

### Web

Necesita Node.js 20.9 o posterior. Copia [lol-stats/.env.example](lol-stats/.env.example) como `lol-stats/.env.local`, rellena los valores y ejecuta:

```bash
cd lol-stats
npm install
npm run dev      # http://localhost:3000
npm run build    # compilación de producción
```

### App de escritorio

Necesita Windows, Node.js y Rust estable.

```bash
cd desktop
npm ci
npm run tauri dev
npm run tauri build
```

## Variables de entorno

| Variable | Uso |
|---|---|
| `RIOT_API_KEY` | Clave de la API de Riot |
| `RIOT_PLATFORM` | Opcional. Servidor de Riot; por defecto, `euw1` |
| `RIOT_REGION` | Opcional. Región de Riot; por defecto, `europe` |
| `SEASON_START` | Opcional. Fecha desde la que cuenta la season |
| `SUPABASE_URL` | Dirección del proyecto de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave secreta de Supabase, solo para el servidor |
| `ADMIN_PASSWORD` | Acceso al panel de administración |
| `MEMBER_SECRET` | Firma de las sesiones de los miembros |
| `CRON_SECRET` | Protege las tareas automáticas |
| `CRON_EVERY_MIN` | Opcional. Minutos entre actualizaciones; por defecto, 30 |
| `DISCORD_WEBHOOK_URL` | Avisos en Discord |
| `APP_TZ` | Opcional. Zona horaria; por defecto, `Atlantic/Canary` |

Los valores van en `.env.local` o en el panel de Vercel, nunca en Git.

## Base de datos

Los archivos SQL se ejecutan en el SQL Editor de Supabase, empezando por `supabase.sql`. Los demás añaden funciones concretas y cada uno explica al principio para qué sirve.

El repositorio no contiene todo el esquema. El código también usa tablas que no crea ninguno de estos archivos (por ejemplo, `member_auth`, `site_flags` y `challenges`) y menciona tres scripts que no están aquí: `member-auth.sql`, `member-extras.sql` y `salud-y-copias.sql`. Hacen falta para montar una base de datos desde cero.

## Despliegue

- **Web:** Vercel, con `lol-stats` como directorio raíz del proyecto. `vercel.json` lanza `/api/refresh` una vez al día.
- **Tareas automáticas:** cron-job.org llama con `CRON_SECRET` a `/api/refresh`, `/api/alerts` (cada 30 minutos), `/api/backup` (semanal) y `/api/weekly` (domingos).
- **App:** un cambio en `desktop/` que llega a `main` compila el instalador y lo publica en Releases. Para sacar una versión nueva, sube `version` en `desktop/src-tauri/tauri.conf.json`.

La web consulta las Releases de este repositorio sin autenticarse para ofrecer el instalador en `/api/app`. **Si el repositorio pasa a ser privado, esa descarga y el aviso de versiones nuevas dejan de funcionar.** Antes habría que publicar el instalador en otro sitio y cambiar `REPO` en `lol-stats/app/api/app/route.js`.

La guía original para conseguir la clave de Riot y montar la web está en [lol-stats/README.md](lol-stats/README.md).

---

Desarrollado por **Joan Gabriel Mederos Platonov** · [GitHub](https://github.com/Joan-Gabriel-Mederos-Platonov)
