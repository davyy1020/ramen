/**
 * Resolves a public asset path safely against Vite's configured BASE_URL
 * so assets work identically on localhost and GitHub Pages subdirectories (/ramen/).
 */
export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  if (base.endsWith('/')) {
    return `${base}${clean}`;
  }
  return `${base}/${clean}`;
}
