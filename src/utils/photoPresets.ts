// Utilitas preset foto lokal berbasis SVG data URI (tanpa URL eksternal) dan helper perhitungan pajak weekday/weekend

export type TaxMode = 'Persen' | 'Nominal';

export interface TaxConfig {
  weekdayTaxMode: TaxMode;
  weekdayTaxValue: number;
  weekendTaxMode: TaxMode;
  weekendTaxValue: number;
  taxIncluded: boolean;
}

export function buildSvgPhotoDataUrl(
  variant: 'lahan' | 'spot' | 'kavling',
  title: string,
  subtitle: string,
  palette: 'pine' | 'emerald' | 'sky' | 'amber' = 'pine'
): string {
  const colors = {
    pine: { sky: '#DBEAFE', hill1: '#93C5FD', hill2: '#3B82F6', accent: '#0B235A', tent: '#1D4ED8' },
    emerald: { sky: '#ECFDF5', hill1: '#A7F3D0', hill2: '#34D399', accent: '#064E3B', tent: '#059669' },
    sky: { sky: '#F0F9FF', hill1: '#BAE6FD', hill2: '#60A5FA', accent: '#0B235A', tent: '#0284C7' },
    amber: { sky: '#FFFBEB', hill1: '#FDE68A', hill2: '#60A5FA', accent: '#0B235A', tent: '#D97706' },
  }[palette];

  const safeTitle = title.replace(/[<>&'"]/g, '');
  const safeSub = subtitle.replace(/[<>&'"]/g, '');

  const mainVisual =
    variant === 'lahan'
      ? `
        <path d="M0 155 Q110 105 235 140 T480 120 L480 260 L0 260 Z" fill="${colors.hill1}" />
        <path d="M0 190 Q150 155 310 182 T480 170 L480 260 L0 260 Z" fill="${colors.hill2}" opacity="0.45" />
        <g fill="${colors.accent}">
          <polygon points="75,70 48,140 102,140" />
          <polygon points="75,105 40,185 110,185" />
          <polygon points="138,88 115,150 161,150" />
          <polygon points="392,76 364,145 420,145" />
          <polygon points="392,110 356,190 428,190" />
        </g>
        <polygon points="245,120 195,195 295,195" fill="${colors.tent}" />
        <polygon points="245,120 245,195 295,195" fill="${colors.accent}" />
        <polygon points="245,152 227,195 263,195" fill="#FFFFFF" />
      `
      : variant === 'spot'
      ? `
        <path d="M0 162 Q125 128 240 154 T480 138 L480 260 L0 260 Z" fill="${colors.hill1}" />
        <path d="M0 195 Q180 175 340 192 T480 185 L480 260 L0 260 Z" fill="${colors.hill2}" opacity="0.4" />
        <g fill="${colors.accent}">
          <polygon points="64,84 42,146 86,146" />
          <polygon points="416,80 392,148 440,148" />
        </g>
        <polygon points="175,128 130,192 220,192" fill="${colors.tent}" />
        <polygon points="175,152 159,192 191,192" fill="#FFFFFF" />
        <polygon points="305,122 256,192 354,192" fill="${colors.accent}" />
        <polygon points="305,148 287,192 323,192" fill="#DBEAFE" />
        <rect x="225" y="180" width="30" height="8" rx="4" fill="#92400E" />
      `
      : `
        <path d="M0 168 Q120 140 245 162 T480 148 L480 260 L0 260 Z" fill="${colors.hill1}" />
        <rect x="0" y="196" width="480" height="64" fill="${colors.hill2}" opacity="0.32" />
        <g fill="${colors.accent}">
          <polygon points="82,72 52,148 112,148" />
          <polygon points="82,110 46,194 118,194" />
          <polygon points="398,86 372,152 424,152" />
        </g>
        <polygon points="240,94 156,196 324,196" fill="${colors.tent}" />
        <polygon points="240,94 240,196 324,196" fill="${colors.accent}" />
        <polygon points="240,134 212,196 268,196" fill="#FFFFFF" />
        <rect x="138" y="196" width="204" height="10" rx="4" fill="${colors.accent}" />
        <circle cx="348" cy="182" r="9" fill="#F59E0B" />
      `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 260">
    <rect width="480" height="260" fill="${colors.sky}" />
    <circle cx="395" cy="54" r="24" fill="#FFFFFF" opacity="0.85" />
    ${mainVisual}
    <rect x="16" y="210" width="448" height="36" rx="10" fill="#FFFFFF" opacity="0.94" />
    <text x="28" y="229" font-family="sans-serif" font-size="13" font-weight="700" fill="#0B1F4B">${safeTitle}</text>
    <text x="28" y="242" font-family="sans-serif" font-size="10" font-weight="500" fill="#647DA6">${safeSub}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function calcDaySplitTax(
  weekdayAmount: number,
  weekendAmount: number,
  weekdayCount: number,
  weekendCount: number,
  cfg: {
    weekdayTaxMode?: TaxMode;
    weekdayTaxValue?: number;
    weekendTaxMode?: TaxMode;
    weekendTaxValue?: number;
    taxIncluded?: boolean;
  },
  unitDivisorForNominal = 1
): number {
  if (cfg.taxIncluded) return 0;
  const wdMode = cfg.weekdayTaxMode || 'Persen';
  const wdVal = cfg.weekdayTaxValue ?? 0;
  const weMode = cfg.weekendTaxMode || 'Persen';
  const weVal = cfg.weekendTaxValue ?? 0;

  let wdTax = 0;
  if (weekdayCount > 0 && wdVal > 0 && weekdayAmount > 0) {
    wdTax =
      wdMode === 'Persen'
        ? Math.round(weekdayAmount * (wdVal / 100))
        : Math.round(wdVal * weekdayCount * unitDivisorForNominal);
  }

  let weTax = 0;
  if (weekendCount > 0 && weVal > 0 && weekendAmount > 0) {
    weTax =
      weMode === 'Persen'
        ? Math.round(weekendAmount * (weVal / 100))
        : Math.round(weVal * weekendCount * unitDivisorForNominal);
  }

  return wdTax + weTax;
}

export function formatTaxBadge(
  wdMode: TaxMode,
  wdVal: number,
  weMode: TaxMode,
  weVal: number,
  included?: boolean
): string {
  if (wdVal === 0 && weVal === 0) return '0%';
  const fmt = (m: TaxMode, v: number) =>
    m === 'Persen' ? `${v}%` : `Rp${new Intl.NumberFormat('id-ID').format(v)}`;
  const suffix = included ? ' (inkl.)' : '';
  return `WD ${fmt(wdMode, wdVal)} · WE ${fmt(weMode, weVal)}${suffix}`;
}
