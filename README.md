# Quintana Comex S.A.

Sitio web de **Quintana Comex S.A.**, empresa de Comercio Exterior, Gestión Aduanera y Logística Internacional con sede en CABA, Argentina.

Es un sitio estático (HTML, CSS y JavaScript puro), sin frameworks ni proceso de compilación.

## Características

- **Barra de cotización del dólar** (Mayorista, Oficial y Blue) con datos en vivo desde [DolarAPI](https://dolarapi.com), que se actualiza cada 5 minutos. Si la API no responde, muestra valores de referencia.
- **Carrusel en el hero** con autoplay, flechas, puntos de navegación y gestos de deslizamiento en celular.
- **Cinta de textos en movimiento** (marquee) con los servicios principales.
- **Secciones:** Nosotros y proceso de trabajo, Servicios, Sectores, Galería de operaciones y Contacto con mapa.
- **Formulario de contacto** que envía la consulta por correo (`mailto:`) o directo por WhatsApp con los datos cargados.
- **Botón flotante de WhatsApp** y footer con redes sociales (Instagram y LinkedIn).
- **Diseño responsive** y animaciones al hacer scroll, con soporte para `prefers-reduced-motion`.

## Estructura del proyecto

```
.
├── index.html      # Estructura y contenido de la página
├── styles.css      # Estilos y diseño responsive
├── script.js       # Interactividad (menú, carrusel, cotización, formulario)
└── assets/
    └── logo_sinfondo.png   # Logo de la empresa
```

## Cómo ejecutarlo

No requiere instalación. Alcanza con abrir `index.html` en el navegador.

Para probarlo con un servidor local:

```bash
python3 -m http.server 8000
```

Después abrí `http://localhost:8000`.

## Personalización

| Qué cambiar | Dónde |
| --- | --- |
| Velocidad de la cinta de textos | `styles.css`, regla `.marquee-track` (`animation: marquee-scroll 45s ...`). Menos segundos es más rápido. |
| Valores de respaldo del dólar | `script.js`, objeto `fallback` |
| Links de redes sociales | `index.html`, clase `social-link` |
| Imágenes del carrusel y la galería | `index.html`, URLs de Unsplash en `hero-slide` y `gallery-item` |
| Teléfono, correo y dirección | `index.html` (contacto y footer) y `script.js` (formulario y WhatsApp) |
| Colores | `styles.css`, variables en `:root` |

## Tecnologías

- HTML5, CSS3 y JavaScript (ES6+)
- Tipografía [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts)
- [DolarAPI](https://dolarapi.com) para las cotizaciones
- Imágenes de [Unsplash](https://unsplash.com)
- Google Maps (iframe embebido)

## Contacto

**Quintana Comex S.A.**
Av. Suárez 1756, Piso 10 C, CABA (C1288AEL), Buenos Aires, Argentina
Tel / WhatsApp: +54 9 11 7112-3647
Correo: aduana@quintana-comex.com.ar
Web: quintana-comex.com.ar

---

© 2026 Quintana Comex S.A. Todos los derechos reservados.
