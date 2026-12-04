import { getAllValidImageUrls } from '../../utils/imageUtils.js'

// Only replace the four known demo placeholders. Uploaded product photographs
// always take precedence, and no inventory or private/admin data is modified.
const DEMO_IMAGE = /(?:^|\/)parts-finder-(?:piston|hardware|tools|wrench)\.jpg(?:[?#].*)?$/i
const REFERENCES = {
  'filtro de aceite': 'oil-filter',
  'pastillas de freno': 'brake-pads',
  'amortiguador delantero': 'shock-absorber',
  'alternador': 'alternator',
  'empaque de culata': 'head-gasket',
  'disco de freno': 'brake-disc',
  'terminal de direccion': 'tie-rod',
  'motor de arranque': 'starter-motor',
  'filtro de combustible': 'fuel-filter',
  'cilindro de freno': 'brake-cylinder',
  'buje de suspension': 'suspension-bushing',
  'sensor de temperatura': 'temperature-sensor',
  'anillo de piston': 'piston-rings',
  'bomba de agua': 'water-pump',
  'correa de distribucion': 'timing-belt',
  'bomba de direccion hidraulica': 'power-steering-pump',
  'sensor de oxigeno': 'oxygen-sensor'
}

export function getPublicProductMedia(product) {
  const images = getAllValidImageUrls(product)
  const photographs = images.filter((image) => !DEMO_IMAGE.test(image))
  if (photographs.length) return { images: photographs, illustrative: false }

  const name = String(product?.producto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim()
  const key = REFERENCES[name]
  return {
    images: key ? [`/images/catalog-reference/${key}.webp`] : [],
    illustrative: Boolean(key)
  }
}
