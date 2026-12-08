# NERIUM Games

Sitio público de juegos NERIUM, compilado desde el repositorio privado.

## Cuentas y perfiles
Cada juego utiliza cuentas independientes mediante usuario, correo electrónico y contraseña. Se han retirado el SDK, los botones de acceso y la autenticación por Telegram de los juegos.
Cada juego mantiene su propia cuenta independiente:

- **Cookie Defense:** usuario fijo, nombre visible editable, cambio de contraseña y avatar.
- **Flor de la Muerte:** temporalmente en mantenimiento mientras se prepara su nueva etapa.
- **Dragón del Grupo:** registro y acceso propios, con nombre visible, contraseña y avatar.

Los perfiles permiten elegir un icono o subir una imagen, muestran el usuario fijo y el correo asociado para recuperación. Telegram ya no se utiliza como método de acceso.

## Reinicio integral
El progreso, las cuentas y las puntuaciones de los tres juegos se han reiniciado. Los servicios generales de NERIUM se conservan. Flor permanece en mantenimiento.

## Correo y recuperación
El correo se solicita al crear la cuenta y se utiliza para recuperar la contraseña; al iniciar sesión se puede usar el nombre de usuario. La recuperación de contraseña está preparada mediante enlaces temporales. Para activarla hay que configurar en los tres Workers las variables secretas `RESEND_API_KEY` y `EMAIL_FROM` con una cuenta y un remitente verificado de Resend.

## API y datos
Cookie Defense utiliza su Cloudflare Worker como API y Neon para cuentas, perfiles, puntuaciones y progreso. Flor y Dragón también utilizan sus Workers y Neon; los secretos no se publican en este repositorio.

## Publicación
GitHub Actions obtiene la fuente privada, compila los juegos y publica el resultado en GitHub Pages. Este repositorio contiene únicamente el sitio público compilado y su workflow; no contiene credenciales ni datos de cuentas.


## Marcos de clasificación
Los tres primeros puestos del ranking global histórico desbloquean un marco permanente para el avatar: **oro** (1.º), **plata** (2.º) y **bronce** (3.º). El jugador puede equipar cualquiera de los marcos que haya conseguido.

## Contacto
NERIUM no dispone de un buzón de soporte por correo. Para ayuda, los jugadores contactan mediante el grupo oficial. El correo personal de cada jugador se utiliza únicamente para verificación y recuperación automática de la cuenta.
