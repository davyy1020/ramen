export interface OutletRecord {
  id: string;
  name: string;
  area: 'Jakarta Pusat' | 'Jakarta Selatan';
  address: string;
  officialUrl: string;
  verifiedDate: string;
}

export const OFFICIAL_HOTLINE = '+62 811 3453 345';
export const OFFICIAL_HOTLINE_HREF = 'tel:+628113453345';

export const VERIFIED_OUTLETS: OutletRecord[] = [
  {
    id: 'grand-indonesia',
    name: 'Grand Indonesia',
    area: 'Jakarta Pusat',
    address: 'West Mall, Lt. 3A, Unit 21A, 22 & 22A, Jl. MH Thamrin No.1, Jakarta Pusat',
    officialUrl: 'https://www.marugameudon.co.id/stores/',
    verifiedDate: '2026-12-24',
  },
  {
    id: 'gandaria-city',
    name: 'Gandaria City',
    area: 'Jakarta Selatan',
    address: 'Lt. UG, Unit MU 16–17, Jl. K.H. M. Syafii Hadzami No.8, Jakarta',
    officialUrl: 'https://www.marugameudon.co.id/stores/',
    verifiedDate: '2026-12-24',
  },
  {
    id: 'pondok-indah-mall-2',
    name: 'Pondok Indah Mall 2',
    area: 'Jakarta Selatan',
    address: 'Lt. 3, Unit 350–351, Jl. Metro Pondok Indah Blok 3B, Jakarta',
    officialUrl: 'https://www.marugameudon.co.id/stores/',
    verifiedDate: '2026-12-24',
  },
  {
    id: 'blok-m-plaza',
    name: 'Blok M Plaza',
    area: 'Jakarta Selatan',
    address: 'Jl. Bulungan No.78, LG No.09–12, Jakarta Selatan',
    officialUrl: 'https://www.marugameudon.co.id/stores/',
    verifiedDate: '2026-12-24',
  },
];

export const OUTLET_AREAS = ['Semua', 'Jakarta Pusat', 'Jakarta Selatan'] as const;
export type OutletAreaFilter = (typeof OUTLET_AREAS)[number];
