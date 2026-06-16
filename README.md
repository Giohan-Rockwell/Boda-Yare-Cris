# Boda Yare & Cris

Primera version funcional de una invitacion digital estatica para GitHub Pages.

## Archivos principales

- `index.html`: estructura de la invitacion y secciones.
- `styles.css`: paleta, layout responsive y estilos visuales.
- `script.js`: apertura de invitacion, cuenta regresiva, pase personalizado y RSVP.
- `guests.js`: lista editable de invitados.
- `assets/`: carpeta para imagenes futuras.

## Editar invitados

Abre `guests.js` y modifica los objetos de la lista `window.GUESTS`.

Cada invitado usa este formato:

```js
{ id: "marisol-jimenez", name: "Marisol Jimenez", passes: 1, table: "Por asignar", status: "pending" }
```

El enlace personalizado se arma con el `id`:

```text
index.html?guest=marisol-jimenez
```

Si el parametro `guest` no existe o no coincide, la invitacion muestra `Invitado especial`.

## Cambiar telefono RSVP

En `script.js`, cambia la constante:

```js
const RSVP_PHONE = "5210000000000";
```

Usa el numero en formato internacional, sin espacios ni signos.

## Cambiar imagenes

Por ahora la invitacion usa placeholders visuales hechos con CSS. Para usar imagenes reales:

1. Guarda los archivos en `assets/`.
2. Agrega etiquetas `<img>` en `index.html` donde quieras mostrarlas.
3. Usa rutas relativas, por ejemplo:

```html
<img src="assets/foto-portada.jpg" alt="Yare y Cris">
```

## Modificar colores

Los colores principales estan al inicio de `styles.css` dentro de `:root`.

```css
:root {
  --olive: #68724a;
  --beige: #efe4d0;
  --sand: #d8c3a1;
  --coffee: #8a6b52;
  --warm-white: #fffaf0;
}
```

## Publicar en GitHub Pages

1. Sube estos archivos a un repositorio de GitHub.
2. En GitHub, entra a `Settings` > `Pages`.
3. En `Build and deployment`, elige `Deploy from a branch`.
4. Selecciona la rama `main` y la carpeta `/root`.
5. Guarda los cambios y espera a que GitHub genere la URL.

La invitacion funciona abriendo `index.html` localmente y tambien en GitHub Pages.
