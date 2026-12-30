// src/lib/sanity.ts
import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url/lib/types/types'
import { PREVIEW_PICKS } from './previews'

export const client = createClient({
  projectId: 'wzn09rti',
  dataset: 'production',
  // El sitio es estático: los datos se leen una sola vez, al construir. Sin CDN se
  // lee directo de la API, así un build disparado justo después de publicar en el
  // Studio no toma una respuesta vieja que la CDN todavía tenga en caché.
  useCdn: false,
  apiVersion: '2024-01-01',
})

const builder = imageUrlBuilder(client)

export function urlFor(source: SanityImageSource) {
  return builder.image(source)
}

/** Lista srcset de una imagen, recortada a `ratio` (ancho / alto) si se pasa */
export function srcsetFor(source: SanityImageSource, widths: number[], ratio?: number) {
  return widths.map((w) => `${sizedUrl(source, w, ratio)} ${w}w`).join(', ')
}

export function sizedUrl(source: SanityImageSource, w: number, ratio?: number) {
  let b = urlFor(source).width(w).auto('format').quality(80)
  if (ratio) b = b.height(Math.round(w / ratio)).fit('crop')
  return b.url()
}

// Portada dentro del proyecto. La grilla la usa también para adelantar la descarga
// (ver ProjectsPage), así que las dos tienen que pedir exactamente la misma imagen.
export const HERO = {
  ratio: 16 / 7,
  mobileRatio: 32 / 21,
  widths: [640, 1000, 1400, 2000],
  sizes: '(max-width: 1000px) 100vw, calc(100vw - 524px)',
}

// Datos extra de cada imagen: miniatura borrosa (lqip) y dimensiones,
// para reservar el espacio y animar la carga.
export const IMG_META = `"lqip": asset->metadata.lqip, "dims": asset->metadata.dimensions`

// ── Perfil ─────────────────────────────────────────────────
export async function getProfile() {
  return client.fetch(`*[_type == "profile"][0]{
    ...,
    aboutImages[]{ ..., ${IMG_META} }
  }`)
}

/** Muestras y proyecciones anotadas en los proyectos y workshops publicados (para About) */
export async function getEntryScreenings() {
  return client.fetch(
    `*[_type in ["project", "workshop"] && published != false].screenings[defined(title)]{ year, title, venue, city }`
  )
}

// ── Work y Workshops ───────────────────────────────────────
// Son dos colecciones distintas en Sanity ("project" y "workshop") con la misma
// estructura. La diferencia: los proyectos se etiquetan con role + sector,
// y los workshops con tags ("video-and-cinema", "design").
export type Collection = 'project' | 'workshop'

// El rol "workshops" de un proyecto no se ofrece como filtro: Workshops tiene su propia página
export const WORKSHOP_ROLE = 'workshops'

const CARD_FIELDS = `
  _id,
  _type,
  title_es,
  title_en,
  slug_es,
  slug_en,
  year,
  role,
  sector,
  tags,
  featured,
  coverImage{ ..., ${IMG_META} },
  // Galería mínima, para las selecciones a mano de previews.ts
  "galleryImages": gallery[_type == "image" && defined(asset)]{ _key, showInPreview, asset, crop, hotspot },
  // Lo mismo para los talleres que agrupan sus imágenes por trabajo
  "workImages": works[]{ _key, "images": items[_type == "image" && defined(asset)]{ _key, asset, crop, hotspot } },
  // Imágenes que se muestran al hacer hover sobre la portada, si no hay selección a mano
  // en previews.ts. Solo las horizontales:
  // llenan el marco de la portada sin perder casi nada al recortarse.
  // Van las marcadas en Sanity con "showInPreview"; si no hay ninguna marcada
  // (o ninguna horizontal entre ellas), las primeras 4 horizontales de la galería.
  "previews": select(
    count(gallery[_type == "image" && defined(asset) && showInPreview == true && asset->metadata.dimensions.aspectRatio > 1.1]) > 0 =>
      gallery[_type == "image" && defined(asset) && showInPreview == true && asset->metadata.dimensions.aspectRatio > 1.1][0...6]{ asset, crop, hotspot },
    gallery[_type == "image" && defined(asset) && asset->metadata.dimensions.aspectRatio > 1.1][0...4]{ asset, crop, hotspot }
  )
`

// Cambia las previews automáticas por las elegidas en previews.ts.
// Lo marcado en Sanity ("showInPreview") manda sobre esa lista.
function withPicks({ galleryImages, workImages, ...entry }: any) {
  const images: any[] = [
    ...(galleryImages ?? []),
    // el _key de una imagen solo es único dentro de su trabajo
    ...(workImages ?? []).flatMap((work: any) =>
      (work.images ?? []).map((img: any) => ({ ...img, _key: `${work._key}/${img._key}` }))
    ),
  ]
  if (images.some((img) => img.showInPreview === true)) return entry
  const picks = (PREVIEW_PICKS[entry._id] ?? [])
    .map((key) => images.find((img) => img._key === key))
    .filter(Boolean)
  return picks.length > 0 ? { ...entry, previews: picks } : entry
}

async function getCollection(type: Collection) {
  const entries = await client.fetch(
    // Los workshops van por fecha, del más reciente al más antiguo; los proyectos, por orden manual
    type === 'workshop'
      ? `*[_type == $type && published != false] | order(year desc, order asc) { ${CARD_FIELDS} }`
      : `*[_type == $type && published != false] | order(featured desc, order asc, year desc) { ${CARD_FIELDS} }`,
    { type }
  )
  return entries.map(withPicks)
}

export async function getProjects() {
  return getCollection('project')
}

export async function getWorkshops() {
  return getCollection('workshop')
}

/** Un proyecto o workshop completo, para su página. Busca por slug_en y, si no, por slug_es. */
export async function getEntry(type: Collection, slug: string) {
  return client.fetch(
    `*[_type == $type && (slug_en.current == $slug || slug_es.current == $slug)]
      | order(select(slug_en.current == $slug => 0, 1) asc)[0]{
      _id, _type, title_en, title_es, slug_en, slug_es, headline_en, headline_es,
      year, agency, role, sector, tags,
      contextAndChallenge_en, solution_en, results_en,
      contextAndChallenge_es, solution_es, results_es,
      gallery[]{ _type, _key, caption, caption_es, asset, crop, hotspot, videoUrl, isPortrait, halfWidth, ${IMG_META} },
      works[]{
        _key, title, title_en, authors, link,
        items[]{ _key, _type, asset, crop, hotspot, ${IMG_META}, "videoUrl": file.asset->url, poster{ asset, ${IMG_META} } }
      },
      link, linkLabel,
      coverImage{ ..., ${IMG_META} },
      credits[]{ role_en, role_es, names },
      screenings[]{ year, title, venue, city },
      awards[]{ year, title, detail }
    }`,
    { type, slug }
  )
}

export function slugOf(entry: any): string | undefined {
  return entry?.slug_en?.current ?? entry?.slug_es?.current
}

// ── Misc ───────────────────────────────────────────────────
// Documento único con imágenes y videos sueltos, en el orden en que se ven.
export async function getMisc() {
  return client.fetch(`*[_type == "misc"][0]{
    intro_en, intro_es,
    items[hidden != true]{
      _key, _type, caption, caption_es, year,
      asset, crop, hotspot, ${IMG_META},
      "videoUrl": file.asset->url,
      poster{ asset, ${IMG_META} }
    }
  }`)
}

// ── Art ────────────────────────────────────────────────────
// Cada categoría ("artCategory") trae su lista de piezas, en el orden en que se ven.
export async function getArtCategories() {
  return client.fetch(`*[_type == "artCategory" && published != false] | order(order asc, title_en asc) {
    _id, title_en, title_es, layout,
    "slug": slug.current,
    items[hidden != true]{
      _key, _type, title, title_es, details, details_es, year,
      description_en, description_es, link, linkLabel, linkLabel_es,
      moreLinks[]{ label, label_es, url }, sideBySide,
      asset, crop, hotspot, ${IMG_META},
      "videoUrl": file.asset->url,
      poster{ asset, ${IMG_META} }
    }
  }`)
}
