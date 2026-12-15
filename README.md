# Limit Modular SpA

Propuesta de sitio web y activos de marca de **Limit Modular SpA** — construcción modular (habitacional, oficinas, bodegas, sanitarios, marítimos).

## Estructura

```
index.html        Sitio: primer diseño (estilo Apple + liquid glass) con 2 secciones: Casas modulares y Empresas y faenas
escenas.html      Versión anterior con escenas 3D (grúa, camión) — usa css/ y js/
css/styles.css    Estilos
js/main.js        Animaciones, luz "liquid glass" y formulario de cotización
img/              Fotografías de proyectos (.webp)
img/brand/        Logo para web, favicon e imagen para compartir
brand/logo/       Logo v1: .ai (Illustrator), .svg, .png, .jsx (script generador)
brand/logo/propuestas/       4 conceptos nuevos (láminas de presentación)
brand/logo/propuestas/kits/  Kit completo por concepto: .ai con 8 versiones + aplicaciones, SVG y PNG
```

## Sitio publicado

https://benjaminrqm.github.io/limit-modular/ (GitHub Pages, se actualiza solo con cada push a `main`).

## Ver el sitio en local

Abrir `index.html` en el navegador, o:

```bash
python3 -m http.server 8000
```

## Formulario de cotización

No necesita servidor: al enviar, arma la solicitud y abre el correo (limitmodular@gmail.com) o WhatsApp (+56 9 3216 4951) del visitante con el mensaje listo. Para recibir las solicitudes directo en una bandeja, se puede conectar Formspree o Netlify Forms en `js/main.js`.

## Cómo trabajar en equipo

1. Clonar: `git clone https://github.com/benjaminrqm/limit-modular.git`
2. Crear una rama por cambio: `git checkout -b nombre-del-cambio`
3. Commit + push y abrir un Pull Request hacia `main`.

## Marca

| Color | HEX |
|---|---|
| Grafito (fondo) | `#111318` |
| Acero | `#A7ADB5` |
| Oro | `#B8975A` |
| Papel | `#F4F2EE` |

**Logo oficial: concepto 03 "Su espacio"** — `brand/logo/propuestas/kits/03-su-espacio/` (versiones .ai, SVG, PNG) y animación en `brand/logo/animacion/`. Tipografía del logotipo: Montserrat Bold + Medium. En el sitio: `img/brand/` (isotipo, logo horizontal, favicon, imagen para compartir).
