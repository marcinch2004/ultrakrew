import manifest from '../data/image-derivatives.json' with { type: 'json' };

/** Display sizes for the layouts that share one full-size original. */
export const imageSizes = {
  hero: '100vw',
  gallery: '(min-width: 1100px) 14rem, (min-width: 700px) 30vw, 45vw',
  figure: '(min-width: 900px) 52rem, calc(100vw - 2rem)',
  poster: 'min(65ch, calc(100vw - 2.5rem))',
  logo: '(min-width: 1100px) 10rem, 30vw',
  team: '15rem',
  teaser: '(min-width: 1100px) 26rem, (min-width: 800px) 46vw, calc(100vw - 2rem)',
  featured: '(min-width: 900px) 52rem, calc(100vw - 2rem)',
};

/**
 * srcset for a remote original, when smaller WebP files exist on the media host.
 * The JSON import is what puts the list in the Astro bundle. Reading the file
 * from import.meta.url misses after Vite rewrites that URL, and the build then
 * emits every photograph at full size.
 */
export function responsiveImage(src, sizes) {
  const item = manifest[src];
  if (!item?.width || !item?.height) return {};
  const variants = Array.isArray(item.variants) ? item.variants : [];
  const picture = { width: item.width, height: item.height };
  if (variants.length === 0) return picture;

  picture.srcset = variants.map((variant) => `${variant.url} ${variant.width}w`).join(', ');
  picture.sizes = sizes;
  const largest = variants.reduce((best, variant) => (variant.width > best.width ? variant : best));
  // A 480px stand-in is too soft once someone opens the photograph.
  if (largest.width >= 960) {
    picture.full = largest.url;
    picture.fullWidth = largest.width;
    picture.fullHeight = Math.max(1, Math.round((item.height * largest.width) / item.width));
  }
  return picture;
}
