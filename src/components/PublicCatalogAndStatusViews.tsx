import React from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Search,
  ShieldCheck,
  Ticket,
  Users,
  XCircle,
} from 'lucide-react';
import {
  ADDON_OPTIONS,
  formatRupiahNoSpace,
  formatShortIdDate,
  getRemainingAmount,
} from '../data/reservations';
import {
  FacilityItem,
  KavlingDateStatusEntry,
  KavlingOption,
  LahanItem,
  NavigationLabelsSettings,
  PackageOption,
  Reservation,
  SpotItem,
} from '../types/reservation';
import { buildSvgPhotoDataUrl, formatTaxBadge } from '../utils/photoPresets';

export function getBlockedDateInRange(
  kavId: string,
  checkInIso: string,
  checkOutIso: string,
  statuses?: Record<string, KavlingDateStatusEntry>
): { isoDate: string; entry: KavlingDateStatusEntry } | null {
  if (!statuses || !checkInIso) return null;
  const [y, m, d] = checkInIso.split('-').map(Number);
  const [cy, cm, cd] = (checkOutIso || checkInIso).split('-').map(Number);
  const start = new Date(y, (m || 1) - 1, d || 1);
  const end = new Date(cy, (cm || 1) - 1, cd || 1);
  const diffDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000));
  for (let i = 0; i < Math.min(diffDays, 30); i++) {
    const cur = new Date(y, (m || 1) - 1, (d || 1) + i);
    const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(
      cur.getDate()
    ).padStart(2, '0')}`;
    const entry = statuses[`${kavId}:${iso}`];
    if (entry && entry.status !== 'Tersedia') {
      return { isoDate: iso, entry };
    }
  }
  return null;
}

/* =========================================================
   PROMPT 23 — CEK STATUS BOOKING (PUBLIK)
========================================================= */
interface PublicStatusViewProps {
  reservations: Reservation[];
  onPayNow: (r: Reservation) => void;
  onOpenTicketFor: (r: Reservation) => void;
}

export const PublicStatusView: React.FC<PublicStatusViewProps> = ({
  reservations,
  onPayNow,
  onOpenTicketFor,
}) => {
  const [codeInput, setCodeInput] = React.useState('LP-2406-031');
  const [phoneInput, setPhoneInput] = React.useState('0812-1144-4821');
  const [searched, setSearched] = React.useState(true);
  const [result, setResult] = React.useState<Reservation | null>(() => {
    return (
      reservations.find((r) => r.bookingCode === 'LP-2406-031') || null
    );
  });

  const runLookup = (rawCode: string, rawPhone: string) => {
    const cleanCode = rawCode.trim().toUpperCase();
    const cleanDigits = rawPhone.replace(/\D/g, '');
    const found = reservations.find(
      (r) =>
        r.bookingCode.toUpperCase() === cleanCode &&
        r.guestPhone.replace(/\D/g, '') === cleanDigits
    );
    setResult(found || null);
    setSearched(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(codeInput, phoneInput);
  };

  const selectDemo = (code: string) => {
    const target = reservations.find((r) => r.bookingCode === code);
    if (!target) return;
    setCodeInput(target.bookingCode);
    setPhoneInput(target.guestPhone);
    setResult(target);
    setSearched(true);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-white border border-[#E0E9F6] rounded-2xl p-6 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <div>
          <span className="inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
            Layanan mandiri tamu
          </span>
          <h1 className="text-2xl font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-2">
            Cek status booking
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Masukkan kode booking dan nomor WhatsApp pemesan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
              Kode booking
            </label>
            <input
              type="text"
              required
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="LP-2406-031"
              className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
              Nomor WhatsApp
            </label>
            <input
              type="text"
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="0812-xxxx-xxxx"
              className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] inline-flex items-center justify-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Cek status</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
          <span className="text-[#647DA6]">Contoh cepat:</span>
          {['LP-2406-031', 'LP-2406-030', 'LP-2406-027'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => selectDemo(code)}
              className="px-2 py-1 rounded-md bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] font-mono-tabular text-[11px] font-semibold hover:bg-[#DBEAFE]"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Hasil Pencarian */}
      {searched && !result && (
        <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5 flex items-start gap-3 text-xs text-[#B91C1C]">
          <XCircle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.8} />
          <div>
            <div className="font-bold text-sm">
              Kode booking tidak ditemukan
            </div>
            <p className="mt-0.5">
              Kode booking tidak ditemukan. Periksa kembali kode dan nomor WhatsApp.
            </p>
          </div>
        </div>
      )}

      {searched && result && (
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-6 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-5">
          {/* Header hasil */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EEF4FC]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-mono-tabular font-bold bg-[#1D4ED8] text-white">
                  {result.bookingCode}
                </span>
                <span
                  className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    result.status === 'Perlu verifikasi'
                      ? 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                      : result.status === 'Belum bayar'
                      ? 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                      : result.status === 'Check-in'
                      ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                      : 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                  }`}
                >
                  {result.status === 'Perlu verifikasi'
                    ? 'Menunggu verifikasi'
                    : result.status}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#0B1F4B] mt-2">
                {result.guestName}
              </h2>
              <p className="text-xs text-[#344B73] mt-0.5">
                {result.kavling} · {formatShortIdDate(result.checkInDate)}–
                {formatShortIdDate(result.checkOutDate, true)} · {result.guestCount} tamu
              </p>
            </div>
          </div>

          {/* Timeline vertikal 4 langkah */}
          <div className="space-y-3">
            {[
              {
                label: 'Reservasi dibuat',
                time: '16 Jun · 09:05',
                state: 'done' as const,
              },
              {
                label: 'Bukti pembayaran diunggah',
                time:
                  result.status === 'Belum bayar'
                    ? 'Menunggu pembayaran'
                    : '16 Jun · 09:12',
                state:
                  result.status === 'Belum bayar'
                    ? ('active' as const)
                    : ('done' as const),
              },
              {
                label: 'Menunggu verifikasi admin',
                time:
                  result.status === 'Perlu verifikasi'
                    ? 'Sedang diperiksa'
                    : result.status === 'Belum bayar'
                    ? 'Belum diproses'
                    : 'Terverifikasi',
                state:
                  result.status === 'Perlu verifikasi'
                    ? ('active' as const)
                    : result.status === 'Belum bayar'
                    ? ('pending' as const)
                    : ('done' as const),
              },
              {
                label: 'E-tiket terbit',
                time:
                  result.status === 'Terkonfirmasi' ||
                  result.status === 'Check-in' ||
                  result.status === 'Check-out'
                    ? 'Aktif & siap scan'
                    : 'Belum terbit',
                state:
                  result.status === 'Terkonfirmasi' ||
                  result.status === 'Check-in' ||
                  result.status === 'Check-out'
                    ? ('done' as const)
                    : ('pending' as const),
              },
            ].map((step, idx) => (
              <div key={step.label} className="flex items-start gap-3">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 ${
                    step.state === 'done'
                      ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857]'
                      : step.state === 'active'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#F4F8FD] border border-[#DCE7F5] text-[#8FA5C6]'
                  }`}
                >
                  {step.state === 'done' ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                  ) : (
                    idx + 1
                  )}
                </span>
                <div className="flex-1 flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EEF4FC] last:border-b-0">
                  <span
                    className={`text-xs font-semibold ${
                      step.state === 'pending' ? 'text-[#8FA5C6]' : 'text-[#0B1F4B]'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-[#647DA6]">
                    {step.time}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Ringkasan Nominal */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F4F8FD] border border-[#E0E9F6] rounded-xl p-4">
            <div>
              <div className="text-[11px] text-[#647DA6]">Total</div>
              <div className="font-mono-tabular text-sm font-bold text-[#0B1F4B] mt-0.5">
                {formatRupiahNoSpace(result.totalAmount)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#647DA6]">Sudah dibayar</div>
              <div className="font-mono-tabular text-sm font-bold text-[#047857] mt-0.5">
                {formatRupiahNoSpace(result.paidAmount)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#647DA6]">Sisa pelunasan</div>
              <div className="font-mono-tabular text-sm font-bold text-[#B45309] mt-0.5">
                {formatRupiahNoSpace(getRemainingAmount(result))}
              </div>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {result.status === 'Belum bayar' ? (
              <button
                type="button"
                onClick={() => onPayNow(result)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                <CreditCard className="w-4 h-4" strokeWidth={1.8} />
                <span>Bayar sekarang</span>
              </button>
            ) : result.status === 'Perlu verifikasi' ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#F4F8FD] border border-[#DCE7F5] text-[#8FA5C6] cursor-not-allowed"
                >
                  <Ticket className="w-4 h-4" strokeWidth={1.8} />
                  <span>Lihat e-tiket</span>
                </button>
                <span className="text-xs text-[#647DA6]">
                  Aktif setelah pembayaran terverifikasi
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenTicketFor(result)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857]"
              >
                <Ticket className="w-4 h-4" strokeWidth={1.8} />
                <span>Lihat e-tiket</span>
              </button>
            )}
          </div>
        </div>
      )}

      <p className="text-center text-xs text-[#647DA6]">
        Butuh bantuan? WhatsApp admin{' '}
        <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
          0812-0000-0001
        </span>
      </p>
    </div>
  );
};

/* =========================================================
   PROMPT 24 — DAFTAR & DETAIL PRODUK CAMP (PUBLIK)
========================================================= */
interface PublicProductsViewProps {
  kavlings: KavlingOption[];
  lahans?: LahanItem[];
  spots?: SpotItem[];
  kavlingDateStatuses?: Record<string, KavlingDateStatusEntry>;
  navLabels?: NavigationLabelsSettings;
  checkInDate: string;
  checkOutDate: string;
  guestCount: number;
  onChangeDates: (checkIn: string, checkOut: string, guests: number) => void;
  onSelectDetail: (kavId: string) => void;
}

export const PublicProductsView: React.FC<PublicProductsViewProps> = ({
  kavlings,
  lahans = [],
  spots = [],
  kavlingDateStatuses,
  navLabels,
  checkInDate,
  checkOutDate,
  guestCount,
  onChangeDates,
  onSelectDetail,
}) => {
  const [ci, setCi] = React.useState(checkInDate);
  const [co, setCo] = React.useState(checkOutDate);
  const [guests, setGuests] = React.useState(guestCount);

  const unitLabel = navLabels?.publicLabels.unitSingular || 'Kavling';
  const activeKavlings = kavlings.filter((k) => k.active !== false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onChangeDates(ci, co, guests);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <span className="inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
          Katalog camp · Cikole, Lembang
        </span>
        <h1 className="text-[28px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] pt-1">
          Pilih {unitLabel.toLowerCase()} camping
        </h1>
        <p className="text-sm text-[#344B73]">
          {activeKavlings.length} {unitLabel.toLowerCase()} di Lembayung Pinus, Cikole.
        </p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
            Check-in
          </label>
          <input
            type="date"
            value={ci}
            onChange={(e) => setCi(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
            Check-out
          </label>
          <input
            type="date"
            value={co}
            min={ci}
            onChange={(e) => setCo(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
            Jumlah tamu
          </label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D]"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>
                {n} tamu
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="h-10 px-4 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
        >
          Cari
        </button>
      </form>

      {/* Grid 2x2 Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {activeKavlings.map((k) => {
          const isFull = k.remainingSlots === 0;
          const overCap = guestCount > k.capacity;
          const blocked = getBlockedDateInRange(k.id, checkInDate, checkOutDate, kavlingDateStatuses);
          const unavailable = isFull || Boolean(blocked);
          const photoSrc =
            k.photoUrl ||
            buildSvgPhotoDataUrl('kavling', k.name, `${k.lahan} · ${k.spot}`);
          const matchedSpot = spots.find((s) => s.name === k.spot);
          const matchedLahan = lahans.find((l) => l.name === k.lahan);

          return (
            <div
              key={k.id}
              className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="relative rounded-xl overflow-hidden border border-[#DCE7F5] bg-[#F4F8FD]">
                  <img
                    src={photoSrc}
                    alt={k.name}
                    className="w-full h-[165px] object-cover"
                  />
                  {(matchedLahan?.photoUrl || matchedSpot?.photoUrl) && (
                    <div className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-white/95 border border-[#DCE7F5] rounded-lg px-2 py-1 text-[10px] font-semibold text-[#0B1F4B]">
                      <span>{k.lahan}</span>
                      <span className="text-[#647DA6]">·</span>
                      <span>{k.spot}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#0B1F4B]">{k.name}</h2>
                    <p className="text-xs text-[#647DA6] mt-0.5">
                      {k.lahan} · {k.spot} · Kapasitas {k.capacity} tamu
                    </p>
                  </div>

                  {blocked ? (
                    <span className="inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                      {blocked.entry.status}
                    </span>
                  ) : isFull ? (
                    <span className="inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]">
                      Penuh
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                      Tersisa {k.remainingSlots}
                    </span>
                  )}
                </div>

                {blocked && (
                  <div className="px-3 py-2 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#92400E]">
                    Tanggal {blocked.isoDate}: {blocked.entry.status} — {blocked.entry.reason}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {k.features.map((f) => (
                    <span
                      key={f}
                      className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] bg-[#F4F8FD] text-[#344B73] border border-[#DCE7F5]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#EEF4FC] flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono-tabular text-base font-extrabold text-[#1D4ED8]">
                    {formatRupiahNoSpace(k.pricePerNight)}
                    <span className="text-xs font-normal text-[#647DA6]">
                      /malam
                    </span>
                  </div>
                  {(k.weekendPrice ?? 0) > k.pricePerNight && (
                    <div className="text-[11px] font-mono-tabular text-[#647DA6]">
                      Weekend {formatRupiahNoSpace(k.weekendPrice || 0)}
                    </div>
                  )}
                  {overCap && !unavailable && (
                    <div className="text-[11px] text-[#B45309]">
                      Maks. {k.capacity} orang
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDetail(k.id)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                >
                  Lihat detail
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface PublicProductDetailViewProps {
  kavling: KavlingOption;
  packages: PackageOption[];
  lahans?: LahanItem[];
  spots?: SpotItem[];
  facilities?: FacilityItem[];
  kavlingDateStatuses?: Record<string, KavlingDateStatusEntry>;
  navLabels?: NavigationLabelsSettings;
  checkInDate?: string;
  checkOutDate?: string;
  onBackToCatalog: () => void;
  onSelectDateAndBook: (kavId: string) => void;
}

export const PublicProductDetailView: React.FC<PublicProductDetailViewProps> = ({
  kavling,
  packages,
  lahans = [],
  spots = [],
  facilities = [],
  kavlingDateStatuses,
  navLabels,
  checkInDate = '2026-06-24',
  checkOutDate = '2026-06-26',
  onBackToCatalog,
  onSelectDateAndBook,
}) => {
  const publicPackages = packages.filter(
    (p) =>
      p.showPublic !== false &&
      (!p.allowedSpots || p.allowedSpots.length === 0 || p.allowedSpots.includes(kavling.spot))
  );

  const matchedLahan = lahans.find((l) => l.name === kavling.lahan);
  const matchedSpot = spots.find((s) => s.name === kavling.spot);
  const kavPhoto =
    kavling.photoUrl ||
    buildSvgPhotoDataUrl('kavling', kavling.name, `${kavling.lahan} · ${kavling.spot}`);
  const lahanPhoto =
    matchedLahan?.photoUrl ||
    buildSvgPhotoDataUrl('lahan', kavling.lahan, matchedLahan?.description || 'Area wisata utama');
  const spotPhoto =
    matchedSpot?.photoUrl ||
    buildSvgPhotoDataUrl('spot', kavling.spot, matchedSpot?.notes || `Zona di ${kavling.lahan}`);

  const blocked = getBlockedDateInRange(
    kavling.id,
    checkInDate,
    checkOutDate,
    kavlingDateStatuses
  );

  const areaLabel = navLabels?.publicLabels.areaLabel || 'Lahan';
  const spotLabel = navLabels?.publicLabels.spotLabel || 'Spot';
  const paketLabel = navLabels?.publicLabels.paketLabel || 'Paket';
  const fasLabel = navLabels?.publicLabels.fasilitasLabel || 'Fasilitas';

  const rentableFacilities = facilities.filter(
    (f) => f.status === 'Aktif' && f.isRentable && (f.weekdayPrice ?? 0) > 0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-semibold text-[#647DA6] flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Katalog</span>
          </button>
          <span>/</span>
          <span className="text-[#0B1F4B]">{kavling.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6 items-start">
        <div className="space-y-5">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
            <img
              src={kavPhoto}
              alt={kavling.name}
              className="w-full h-[240px] object-cover rounded-xl border border-[#DCE7F5] bg-[#F4F8FD]"
            />

            {/* Galeri Foto Lahan & Spot */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#DCE7F5] bg-[#F8FBFF] overflow-hidden">
                <img
                  src={lahanPhoto}
                  alt={kavling.lahan}
                  className="w-full h-[92px] object-cover"
                />
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1F4B]">
                  {areaLabel}: {kavling.lahan}
                </div>
              </div>
              <div className="rounded-xl border border-[#DCE7F5] bg-[#F8FBFF] overflow-hidden">
                <img
                  src={spotPhoto}
                  alt={kavling.spot}
                  className="w-full h-[92px] object-cover"
                />
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#0B1F4B]">
                  {spotLabel}: {kavling.spot}
                </div>
              </div>
            </div>

            {blocked && (
              <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                Catatan jadwal ({blocked.isoDate}): <strong>{blocked.entry.status}</strong> —{' '}
                {blocked.entry.reason}
              </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#0B1F4B]">
                  {kavling.name}
                </h1>
                <p className="text-sm text-[#344B73] mt-0.5">
                  {kavling.lahan} · {kavling.spot} · Cikole, Lembang
                </p>
              </div>
              <span className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                Kapasitas {kavling.capacity} orang
              </span>
            </div>

            {kavling.notes && (
              <p className="text-xs text-[#344B73] leading-relaxed">
                {kavling.notes}
              </p>
            )}

            <div className="flex flex-wrap gap-1.5">
              {kavling.features.map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center rounded-md px-2.5 py-1 text-xs bg-[#F4F8FD] text-[#344B73] border border-[#DCE7F5]"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* Paket tersedia khusus spot kavling ini */}
          <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                {paketLabel} tersedia di {kavling.spot}
              </h2>
              <span className="text-[11px] text-[#647DA6]">
                {publicPackages.length} pilihan
              </span>
            </div>
            <div className="space-y-2.5">
              {publicPackages.map((p) => {
                const pkgFacilities = (p.facilityIds || [])
                  .map((fid) => facilities.find((f) => f.id === fid))
                  .filter(Boolean) as FacilityItem[];

                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#0B1F4B]">
                            {p.name}
                          </span>
                          {p.badge && (
                            <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                              {p.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#647DA6] mt-0.5">{p.description}</p>
                      </div>
                      <div className="text-right whitespace-nowrap shrink-0">
                        <span className="font-mono-tabular text-xs font-bold text-[#1D4ED8]">
                          {p.pricePerNight === 0
                            ? 'Gratis'
                            : `${formatRupiahNoSpace(p.pricePerNight)}/malam`}
                        </span>
                        {(p.weekendPrice ?? 0) > p.pricePerNight && (
                          <div className="text-[10px] font-mono-tabular text-[#647DA6]">
                            WE {formatRupiahNoSpace(p.weekendPrice || 0)}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#344B73]">
                      <span className="px-2 py-0.5 rounded bg-white border border-[#DCE7F5]">
                        Tamu: {p.minGuests || 1}–{p.maxGuests || kavling.capacity} org
                      </span>
                      {p.extraPersonChargeEnabled && (
                        <span className="px-2 py-0.5 rounded bg-white border border-[#DCE7F5]">
                          Ekstra &gt;{p.includedGuests || p.minGuests || 2} org:{' '}
                          {formatRupiahNoSpace(p.extraPersonWeekdayPrice || 0)}/org
                          {p.extraPersonIncludeExtraBed
                            ? ` (+ Extra Bed ${formatRupiahNoSpace(p.extraBedWeekdayPrice || 0)})`
                            : ' (tanpa extra bed)'}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-white border border-[#DCE7F5]">
                        Pajak:{' '}
                        {formatTaxBadge(
                          p.weekdayTaxMode || 'Persen',
                          p.weekdayTaxValue ?? p.taxPct ?? 0,
                          p.weekendTaxMode || 'Persen',
                          p.weekendTaxValue ?? p.taxPct ?? 0,
                          p.taxIncluded
                        )}
                      </span>
                    </div>

                    {pkgFacilities.length > 0 && (
                      <div className="pt-1.5 border-t border-[#E0E9F6] flex flex-wrap gap-1.5">
                        {pkgFacilities.map((f) => {
                          const hasPrice = f.isRentable && (f.weekdayPrice ?? 0) > 0;
                          return (
                            <span
                              key={f.id}
                              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium bg-white border border-[#DCE7F5] text-[#0B1F4B]"
                            >
                              <span>{f.name}</span>
                              <span className="font-mono-tabular text-[#1D4ED8] font-semibold">
                                {hasPrice
                                  ? `(${formatRupiahNoSpace(f.weekdayPrice || 0)})`
                                  : '(Gratis)'}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add-on & Fasilitas Sewa */}
          <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
            <h2 className="text-base font-bold text-[#0B1F4B]">
              Add-on &amp; {fasLabel} Sewa
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {rentableFacilities.map((f) => (
                <div
                  key={f.id}
                  className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0B1F4B]">
                      {f.name}
                    </span>
                    <span className="font-mono-tabular text-xs font-bold text-[#1D4ED8]">
                      {formatRupiahNoSpace(f.weekdayPrice || 0)}/{f.unitLabel || 'paket'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#647DA6] mt-1">
                    {f.description || f.category}
                  </p>
                </div>
              ))}
              {ADDON_OPTIONS.map((a) => (
                <div
                  key={a.id}
                  className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0B1F4B]">
                      {a.label}
                    </span>
                    <span className="font-mono-tabular text-xs font-bold text-[#1D4ED8]">
                      {formatRupiahNoSpace(a.price)}/{a.unit}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#647DA6] mt-1">{a.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kartu Harga & CTA Kanan */}
        <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4 lg:sticky lg:top-[84px]">
          <div>
            <div className="text-xs text-[#647DA6]">Tarif kavling mulai dari</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[#1D4ED8] mt-1">
              {formatRupiahNoSpace(kavling.pricePerNight)}
              <span className="text-xs font-normal text-[#647DA6]">/malam</span>
            </div>
            {(kavling.weekendPrice ?? 0) > kavling.pricePerNight && (
              <div className="text-xs font-mono-tabular text-[#344B73] mt-0.5">
                Tarif weekend: {formatRupiahNoSpace(kavling.weekendPrice || 0)}/malam
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] space-y-1.5 text-xs text-[#344B73]">
            <div className="flex justify-between">
              <span>{areaLabel} · {spotLabel}</span>
              <span className="font-semibold text-[#0B1F4B]">
                {kavling.lahan} · {kavling.spot}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Kapasitas maksimal</span>
              <span className="font-semibold text-[#0B1F4B]">
                {kavling.capacity} orang
              </span>
            </div>
            <div className="flex justify-between">
              <span>Slot tersisa</span>
              <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                {kavling.remainingSlots} unit
              </span>
            </div>
            <div className="flex justify-between">
              <span>Pajak kavling</span>
              <span className="font-mono-tabular text-[#0B1F4B]">
                {formatTaxBadge(
                  kavling.weekdayTaxMode || 'Persen',
                  kavling.weekdayTaxValue ?? kavling.taxPct ?? 0,
                  kavling.weekendTaxMode || 'Persen',
                  kavling.weekendTaxValue ?? kavling.taxPct ?? 0,
                  kavling.taxIncluded
                )}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={kavling.remainingSlots === 0}
            onClick={() => onSelectDateAndBook(kavling.id)}
            className="w-full h-10 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-50"
          >
            Pilih tanggal &amp; pesan
          </button>

          <p className="text-[11px] text-[#647DA6] text-center">
            Harga &amp; ketersediaan tanggal dihitung otomatis saat review.
          </p>
        </aside>
      </div>
    </div>
  );
};
