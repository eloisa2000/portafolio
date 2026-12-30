// src/lib/previews.ts
// Imágenes elegidas a mano para el hover de cada portada, en el orden en que aparecen.
// Existen para que el hover no repita la portada: la selección automática toma las
// primeras de la galería, y la primera suele ser la misma pantalla.
//
// Clave: _id del proyecto en Sanity. Valores: _key de cada imagen en su galería
// (no cambia al reordenarla); si la imagen está dentro de un trabajo del taller,
// "_key del trabajo/_key de la imagen". Pueden ser verticales: se recortan al marco.
// Un proyecto que no está acá usa la selección automática de sanity.ts.
export const PREVIEW_PICKS: Record<string, string[]> = {
  // GRAZ
  'project-graz': ['gzo04fotos', 'gzo05modelos', 'gzo11footer', 'gzo07producto'],
  // Golina
  'project-golina': ['g69os0sl', 'g8rx0zca', 'g1zdzu83', 'g3nbtzfi'],
  // Casona Compañía
  '8f12a87b-4ca8-445b-ad0d-054a189af993': ['cc13agenda0', '2e332d0a8823', 'cc10contact', 'c87fcad68de8'],
  // 1000gracias
  'project-1000gracias': ['mg06afich03', 'mg10caso000', 'mg02ident00'],
  // Elisa Cordua
  'project-elisa-cordua': ['g1y78aeo', 'g25260xh'],
  // Renovacom
  '836e9f43-3604-4126-975b-4bdb8c0b9cda': ['9831103b2081', '2419e727b018', '6ed4b2058f65', 'ce4e08cf1f3a'],
  // Usted Está Aquí
  'd8911398-50c9-481b-b8c5-706c2977196b': ['75daee662e4d', '6a5e050a5387', 'edd958954f84', '99b16c551f21'],
  // La CAUSA
  '7378cb0e-99cb-43f0-97c9-8b91723efd7b': ['beec6f31b71e', 'lci3eventos', 'lci4talleres'],
  // Dimerco
  '41282467-307f-4272-8143-af78c00f1e2c': ['2c5091f1750f', '2aed934d2991', 'b8f1fec14933'],
  // Radio Casa
  'project-radiocasa': ['g15seadq'],
  // Code Makers
  '6a7cf27c-1c99-40a7-a47e-57fccb6bae72': ['cm04image', 'cm05image', 'cm06image', 'cm08image'],
  // School of Tech
  'a7f97c20-b248-4601-8b10-69f07ff258a2': ['sot0grid0002', 'sot0carousel'],
  // Screw this Party
  'project-screw-this-party': ['stp02playr', 'stp03npc00', 'stp08tiles', 'stp06sht02'],
  // Calendario Ediciones Peso Pluma
  'project-calendario-peso-pluma': ['cal02img', 'cal03img', 'cal04img', 'cal05img'],
  // Dibujo y naturaleza
  'workshop-dibujar-es-descubrir': ['panul16', 'panul8', 'panul7', 'panul17'],
  // Taller de Interfaces: una imagen de cada trabajo (la portada es de Dylan y el Medallón)
  'workshop-taller-de-interfaces': [
    '07-trip-like-a-dream/s2',
    '06-miku-vs-cinamorroll/s2',
    '01-bumperbook/s1',
    '11-awesome-night-legend/s1',
  ],
  // Taller de Diseño Interactivo
  'workshop-interactive-design-workshop': ['mim03foto00', 'mim08proto0', 'mim09proto0', 'mim05foto00'],
  // Cine en El Tranque: Ciclo de Animación
  'workshop-animation-cycle-sticker-album': ['tranq01foto', 'tranq04pag0', 'tranq05pag0', 'tranq17foto'],
  // Taller de Apps: Memoria Flora Nativa
  'workshop-app-workshop-memoria-flora-nativa': ['apps05clase', 'apps01porta', 'apps07lapto', 'apps03posti'],
}
