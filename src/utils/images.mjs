import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Display sizes for the layouts that share one full-size original. */
export const imageSizes = {
  hero: '100vw',
  gallery: '(min-width: 1100px) 14rem, (min-width: 700px) 30vw, 45vw',
  figure: '(min-width: 900px) 52rem, calc(100vw - 2rem)',
  logo: '(min-width: 1100px) 10rem, 30vw',
  team: '(min-width: 800px) 12rem, calc(100vw - 3rem)',
  teaser: '(min-width: 1100px) 26rem, (min-width: 800px) 46vw, calc(100vw - 2rem)',
  featured: '(min-width: 900px) 52rem, calc(100vw - 2rem)',
};

const manifestPath = fileURLToPath(new URL('../data/image-derivatives.json', import.meta.url));
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

/** srcset for a remote original, when smaller WebP files exist on the media host. */
export function responsiveImage(src, sizes) {
  const item = manifest[src];
  if (!item?.variants?.length) return {};
  return {
    srcset: item.variants.map((variant) => `${variant.url} ${variant.width}w`).join(', '),
    sizes,
    width: item.width,
    height: item.height,
  };
}
