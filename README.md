# Limit Modular SpA

Propuesta de sitio web y activos de marca de **Limit Modular SpA** — construcción modular (habitacional, oficinas, bodegas, sanitarios, marítimos).

## Estructura

```
index.html        Sitio (landing de una página): estructura y contenido
css/styles.css    Estilos
js/main.js        Animaciones, luz "liquid glass" y formulario de cotización
img/              Fotografías de proyectos (.webp)
img/brand/        Logo para web, favicon e imagen para compartir
brand/logo/       Logo v1: .ai (Illustrator), .svg, .png, .jsx (script generador)
brand/logo/propuestas/       4 conceptos nuevos (láminas de presentación)
brand/logo/propuestas/kits/  Kit completo por concepto: .ai con 8 versiones + aplicaciones, SVG y PNG
```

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
| Grafito (fondo) | `#14161C` |
| Acero | `#9EA3AB` |
| Oro | `#C9A15B` |

Tipografía logotipo: sans geométrica (Montserrat / Gotham).
