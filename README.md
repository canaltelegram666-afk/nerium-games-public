# NERIUM Games

**Única dirección oficial:** https://canaltelegram666-afk.github.io/nerium-games-public/

Sitio público de juegos NERIUM, compilado desde el repositorio privado.

## Cuentas y perfiles

Cada juego utiliza una cuenta independiente mediante nombre de usuario y contraseña. No se solicita correo electrónico y la autenticación de los juegos no depende de Telegram.

- **Cookie Defense:** cuenta propia, nombre visible editable, usuario fijo, cambio de contraseña y avatar.
- **Flor de la Muerte:** temporalmente en mantenimiento; se puede administrar la cuenta mientras el juego permanece cerrado.
- **Dragón del Grupo:** cuenta independiente, progresión, clasificación global/semanal/rachas y duelos competitivos.

Los perfiles permiten elegir un icono o subir una imagen personalizada; el avatar del Dragón se muestra a todos los jugadores en los rankings global, semanal y de rachas. Los datos y las contraseñas se guardan en Neon; las contraseñas se almacenan mediante hash.

## Recuperación de contraseña

Al crear una cuenta se genera un **código personal de recuperación** de 48 caracteres, de un solo uso, que se muestra una sola vez. El jugador debe guardarlo fuera del juego. Para restablecer la contraseña se introduce el nombre de usuario, el código y una contraseña nueva.

Después de usarlo, el código anterior queda invalidado y el sistema entrega uno nuevo. Los códigos se almacenan mediante hash en Neon. Tras cinco intentos incorrectos, la recuperación de esa cuenta se bloquea temporalmente durante 15 minutos.

No se utilizan correos electrónicos, Resend ni buzones de NERIUM para el registro o la recuperación. Si un jugador pierde tanto la contraseña como el código, deberá solicitar asistencia mediante el grupo oficial.

## Reinicio integral

El progreso, las cuentas y las puntuaciones de los tres juegos se han reiniciado. Los servicios generales de NERIUM se conservan. Flor permanece en mantenimiento.

## API y datos

Cookie Defense utiliza su Cloudflare Worker como API y Neon para cuentas, perfiles, puntuaciones y progreso. Flor y Dragón también utilizan sus Workers y Neon; los secretos no se publican en este repositorio.

## Navegación y compatibilidad

- El menú oficial se abre mediante un enlace web normal, no como Telegram Mini App. La compilación sustituye también la antigua portada archivada por el HTML adaptable mantenido en la fuente privada.
- El diseño del portal se adapta a ordenador, tablet y móvil: tres columnas en escritorio, dos en tablet y una en móvil.
- Los juegos se abren en sus rutas web oficiales dentro del mismo sitio.

## Publicación

GitHub Actions obtiene la fuente privada, compila los juegos y publica el resultado en GitHub Pages. Este repositorio contiene únicamente el sitio público compilado y su workflow; no contiene credenciales ni datos de cuentas.

## Clasificación de Dragón

El ranking global, semanal y de rachas consolida las entradas por nombre de usuario normalizado. Se han afinado los retos de memoria y la búsqueda de runas del dragón; se valida el progreso semanal y los desbloqueos permanentes del dragón. Cada jugador aparece una sola vez, también cuando el perfil propio ya está incluido en los datos recibidos del servidor. Las posiciones, la paginación y las recompensas de podio se calculan sobre jugadores únicos.

## Marcos de clasificación

Los tres primeros puestos del ranking global histórico desbloquean un marco permanente para el avatar: **oro** (1.º), **plata** (2.º) y **bronce** (3.º). El jugador puede equipar cualquiera de los marcos que haya conseguido.

## Notificaciones móviles del Dragón

- El Dragón permite recibir notificaciones del sistema del móvil aunque el juego no esté abierto, siempre que el jugador active los avisos y conceda permiso al navegador.
- Se notifican los desafíos recibidos, los recordatorios de duelos, los resultados y las novedades.
- El recordatorio diario es opcional: solo se envía a quienes lo activan y llevan al menos un día sin entrar. Respeta las horas de silencio configuradas.
- En iPhone, para recibir avisos web, añade el juego a la pantalla de inicio desde Safari y ábrelo desde su icono (iOS 16.4 o posterior). En Android, utiliza un navegador compatible como Chrome.

## Contacto

NERIUM no dispone de un buzón de soporte por correo. Para ayuda, los jugadores contactan mediante el grupo oficial.

Última actualización: 26 de diciembre de 2026.

## Último ajuste de equilibrio

- Se retira el modo Contrarreloj; la campaña diaria queda como única modalidad de minijuegos.
- Se mantiene la evolución con el coste de XP multiplicado por cuatro.
- La API bloquea las recompensas de versiones antiguas que intenten seguir usando Contrarreloj.
- La campaña diaria muestra únicamente su progreso diario; no quedan rondas ilimitadas.

## Ajustes de competición del Dragón

- Logros de XP actualizados a la nueva escala: 600 XP para Primera Chispa, 5.000 XP para Plata y 13.000 XP para Oro Solar.
- Límite de cinco duelos iniciados como retador por jugador y día, con contador diario reiniciado en UTC.
- El contador de duelos diarios se conserva en el perfil y vuelve a cero con el cambio de día UTC.
- El botón «Compartir mis logros» publica en el tema Dinámicas el XP total acumulado, el título equipado y la liga vigente, con acceso al menú oficial de juegos. El envío del Dragón se conecta con COMUNITY mediante un enlace interno entre Workers y muestra un error legible si Telegram no acepta la publicación.


## Duelos semanales del Dragón

- Antes de iniciar cada duelo se muestran las reglas de puntuación.
- **Victoria:** el ganador recibe +85 XP y el 2 % de los XP actuales del rival; el rival pierde 15 XP.
- **Derrota:** el jugador pierde 15 XP y el rival recibe +85 XP y el 2 % de los XP actuales del jugador.
- El 2 % se calcula sobre los XP del jugador que pierde. Nadie puede bajar de 0 XP; si tiene menos de 15, pierde solo lo que le quede.
- Los cambios de ambos perfiles y el resultado del duelo se registran de forma atómica en Neon.
- El resultado se confirma en el servidor antes de mostrar los puntos finales del duelo.
- La pestaña **Duelos** de la clasificación muestra hasta 100 enfrentamientos recientes de la semana actual y se renueva cada lunes (UTC), junto con la clasificación semanal.
- El botón de compartir muestra el estado de publicación, evita envíos duplicados y comunica los errores.
- Cada fila indica la hora, el ganador, el perdedor y los XP realmente aplicados.
- Se mantiene el límite de cinco duelos iniciados como retador por jugador y día.

## Ajustes de Cookie Defense

- Se ha corregido el alta y acceso de cuentas: la API crea el perfil inicial al registrar y reconoce correctamente las sesiones Bearer.
- Las defensas tienen un alcance de ataque algo más compacto para reducir solapamientos.
- Al colocar o mover defensas se muestran en rojo las zonas de separación no válidas.
- Las defensas ya colocadas se pueden arrastrar con ratón o con el dedo, respetando el camino y la separación mínima.
- Los zorros ocultos ya pueden ser detectados por las defensas normales cuando se acercan; LED y Ghost Piercing mantienen su ventaja de detección a distancia.

<!-- deployment refresh: official Dragon seal favicon and clean HTML 2026-12-24 -->

## Duelos Dragon

Los duelos se deciden por respuestas correctas, nunca por rapidez. Al retar, el retador gasta una de sus cinco oportunidades diarias y responde primero; después responde el retado y los turnos alternan una respuesta cada uno. Responder a un reto recibido no consume una oportunidad. Solo puede contestar quien tiene el turno activo y dispone de una hora desde que se habilita; al responder, el plazo se reinicia para el rival. Hay notificación al recibir el reto y el turno, y recordatorio cuando quedan 15 minutos. Se juegan cinco rondas iniciales; si hay empate, tres rondas extra. Si continúa, el servidor lanza dados de seis caras para ambos y repite las tiradas iguales hasta decidir ganador. La victoria otorga +85 XP y el 2 % de los XP actuales del perdedor; la derrota resta hasta 15 XP sin bajar de cero. Puedes cerrar y reanudar desde la campana, pero el plazo de tu turno sigue corriendo. Si falla la red, la ronda afectada se anula para ambos y se repite con una pregunta nueva. En Memoria, los cristales no quedan marcados; en Runas, las runas elegidas desaparecen de las opciones.
