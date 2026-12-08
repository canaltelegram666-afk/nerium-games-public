# NERIUM Games

Sitio público de juegos NERIUM, compilado desde el repositorio privado.

## Cuentas y perfiles
Cada juego utiliza cuentas independientes mediante usuario, correo electrónico y contraseña. El acceso por Telegram ya no forma parte del flujo de juego.
Cada juego mantiene su propia cuenta independiente:

- **Cookie Defense:** usuario fijo, nombre visible editable, cambio de contraseña y avatar.
- **Flor de la Muerte:** temporalmente en mantenimiento mientras se prepara su nueva etapa.
- **Dragón del Grupo:** registro y acceso propios, con nombre visible, contraseña y avatar.

Los perfiles permiten elegir un icono o subir una imagen. Telegram continúa disponible en Flor y Dragón para quienes ya lo utilizan.

## Reinicio integral
El progreso, las cuentas y las puntuaciones de los tres juegos se han reiniciado. Los servicios generales de NERIUM se conservan. Flor permanece en mantenimiento.

## API y datos
Cookie Defense utiliza su Cloudflare Worker como API y Neon para cuentas, perfiles, puntuaciones y progreso. Flor y Dragón también utilizan sus Workers y Neon; los secretos no se publican en este repositorio.

## Publicación
GitHub Actions obtiene la fuente privada, compila los juegos y publica el resultado en GitHub Pages. Este repositorio contiene únicamente el sitio público compilado y su workflow; no contiene credenciales ni datos de cuentas.
