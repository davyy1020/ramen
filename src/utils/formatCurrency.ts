const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export const OFFICIAL_PRICE_FALLBACK = 'Harga cek di aplikasi resmi';

export function formatPriceIdr(priceIdr: number | null | undefined): string {
  if (typeof priceIdr !== 'number' || !Number.isFinite(priceIdr) || priceIdr <= 0) {
    return OFFICIAL_PRICE_FALLBACK;
  }
  return idrFormatter.format(priceIdr);
}
