# Portafolio

Sitio personal publicado en [elo.pm](https://elo.pm), en inglés y en español (`/es`).
Está hecho con [Astro](https://astro.build) y el contenido se edita en [Sanity](https://www.sanity.io).

## Cómo funciona

- El sitio es **estático**: al construir (`npm run build`), Astro lee todo el contenido de Sanity una sola vez y genera páginas HTML en `dist/`.
- Por eso, **un cambio en Sanity no aparece en la web hasta que se vuelve a construir y publicar el sitio**. Ver [Publicar](#publicar).
- El Studio de Sanity (el editor de contenido) está en <https://portafolio-elo.sanity.studio/>. También se llega con [elo.pm/admin](https://elo.pm/admin).

## Correr el sitio en tu computador

Necesitas Node 22.12 o más nuevo.

```sh
npm install
npm run dev       # servidor local en http://localhost:4321
npm run build     # construye el sitio en ./dist/
npm run preview   # sirve ./dist/ para revisarlo antes de publicar
```

No hace falta ninguna clave: el dataset `production` de Sanity se lee sin autenticación.

### Variables de entorno

| Variable   | Para qué sirve                                                                 | Por defecto       |
| :--------- | :----------------------------------------------------------------------------- | :---------------- |
| `SITE_URL` | Dominio público. Se usa para las URLs canónicas, `og:url`, el sitemap y robots. | `https://elo.pm`  |

## Dónde está cada cosa

```text
src/
├── pages/        Rutas. Las de /es/ reutilizan las mismas vistas que las de inglés.
├── views/        Una vista por sección (Work, Art, Workshops, Misc, About).
├── components/   Piezas compartidas: listados, muro de imágenes, visor, filtros.
├── layouts/      Layout.astro: <head>, SEO, encabezado y navegación.
└── lib/
    ├── sanity.ts Cliente de Sanity y todas las consultas (GROQ).
    ├── i18n.ts   Textos fijos de la interfaz en inglés y español.
    └── labels.ts Nombres de categorías y etiquetas.
sanity/           Esquemas de los documentos (copia de referencia del Studio).
types/            Tipos TypeScript del contenido.
public/           Archivos servidos tal cual (favicon, videos subidos a mano).
```

Las secciones del sitio y su tipo de documento en Sanity:

| Sección    | Ruta                    | Documento en Sanity |
| :--------- | :---------------------- | :------------------ |
| Work       | `/`, `/work/<slug>`     | `project`           |
| Art        | `/art`                  | `artCategory`       |
| Workshops  | `/workshops`, `/workshops/<slug>` | `workshop` |
| Misc       | `/misc`                 | `misc`              |
| About      | `/about`                | `profile`           |

## Publicar

El sitio está en Netlify (sitio `helloelo`). Cada push a `main` construye y publica el sitio, y cada PR genera una deploy preview.

Para que un cambio hecho en el Studio de Sanity aparezca en la web, hay que volver a construir el sitio. Hasta ahora eso se hacía con un commit vacío ("Reconstruir producción: …"). Con la publicación automática de abajo ya no hace falta.

### Publicación automática desde Sanity

La idea: Sanity avisa a Netlify cada vez que se publica algo, y Netlify vuelve a construir el sitio. Se configura una sola vez, en dos paneles, sin tocar código.

**1. Crear un "build hook" en Netlify** (sitio `helloelo`). Es una URL secreta que, al recibir un POST, construye y publica `main`.

En [app.netlify.com](https://app.netlify.com/projects/helloelo) → *Project configuration → Build & deploy → Continuous deployment → Build hooks → Add build hook*. Nombre `Sanity`, rama `main`.

Copia la URL que te da. Trátala como una contraseña: cualquiera que la tenga puede disparar builds.

**2. Crear el webhook en Sanity.** En [sanity.io/manage](https://www.sanity.io/manage) → proyecto `wzn09rti` → *API → Webhooks → Create webhook*:

| Campo       | Valor                                     |
| :---------- | :---------------------------------------- |
| Name        | `Publicar sitio`                          |
| URL         | la URL del build hook del paso 1          |
| Dataset     | `production`                              |
| Trigger on  | Create, Update y Delete                   |
| Filter      | `!(_id in path("drafts.**"))`             |
| HTTP method | `POST`                                    |
| API version | `v2021-03-25` (o la más nueva)            |

El filtro hace que solo se reconstruya al **publicar**, no mientras escribes un borrador.

**3. Probar.** Cambia un texto en el Studio y publícalo. En el panel de Netlify (*Deploys*) debería aparecer un build nuevo a los pocos segundos, y en unos minutos el cambio se ve en elo.pm.

Si publicas varias cosas seguidas se disparan varios builds; Netlify los encola y el último deja el sitio al día.

> El cliente de Sanity (`src/lib/sanity.ts`) usa `useCdn: false` a propósito: así un build que parte justo después de publicar lee el contenido nuevo y no una copia vieja en caché.

## Videos en `public/`

Algunos proyectos en Sanity enlazan videos con una ruta local, por ejemplo `/sitio-full.mp4` (ver el campo de video en `sanity/project.ts`). Esos archivos viven en `public/` aunque no aparezcan en el código. **Antes de borrar o renombrar un video de `public/`, búscalo en el Studio**, o el proyecto que lo usa quedará con un video roto.
