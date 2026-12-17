import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  KavlingDateStatusEntry,
  KavlingOption,
  Reservation,
  ReservationStatus,
} from '../types/reservation';

interface ReservationCalendarViewProps {
  reservations: Reservation[];
  kavlingNames: string[];
  kavlings?: KavlingOption[];
  kavlingDateStatuses?: Record<string, KavlingDateStatusEntry>;
  onOpenDetail: (r: Reservation) => void;
}

const STATUS_STYLE: Record<
  ReservationStatus,
  { block: string; dot: string; label: string }
> = {
  'Perlu verifikasi': {
    block: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    dot: 'bg-[#D97706]',
    label: 'Perlu verifikasi',
  },
  'Belum bayar': {
    block: 'bg-[#F4F8FE] text-[#475569] border-[#DCE7F5]',
    dot: 'bg-[#64748B]',
    label: 'Belum bayar',
  },
  Terkonfirmasi: {
    block: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#C7DDFC]',
    dot: 'bg-[#1D4ED8]',
    label: 'Terkonfirmasi',
  },
  'Check-in': {
    block: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
    dot: 'bg-[#059669]',
    label: 'Check-in',
  },
  'Check-out': {
    block: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
    dot: 'bg-[#94A3B8]',
    label: 'Check-out',
  },
  Dibatalkan: {
    block: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
    dot: 'bg-[#DC2626]',
    label: 'Dibatalkan',
  },
};

const DAYS_IN_JUNE = Array.from({ length: 30 }, (_, i) => i + 1);

function getJuneDay(iso: string): number | null {
  const [y, m, d] = iso.split('-').map(Number);
  if (y === 2026 && m === 6) return d;
  return null;
}

export const ReservationCalendarView: React.FC<ReservationCalendarViewProps> = ({
  reservations,
  kavlingNames,
  kavlings = [],
  kavlingDateStatuses = {},
  onOpenDetail,
}) => {
  const [monthOffset, setMonthOffset] = React.useState(0);
  const [outletFilter, setOutletFilter] = React.useState('Cikole');

  const displayKavlings =
    kavlings.length > 0
      ? kavlings.map((k) => ({ id: k.id, name: k.name }))
      : kavlingNames.map((name) => ({ id: name.toLowerCase().replace(/\s+/g, '-'), name }));

  const monthTitle =
    monthOffset === -1
      ? 'Mei 2026'
      : monthOffset === 1
      ? 'Juli 2026'
      : 'Juni 2026';

  return (
    <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
      {/* Bar atas kalender */}
      <div className="px-4 py-3.5 border-b border-[#EEF4FC] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-[#DCE7F5] bg-[#F4F8FD]">
            <button
              type="button"
              onClick={() => setMonthOffset((m) => Math.max(-1, m - 1))}
              aria-label="Bulan sebelumnya"
              className="p-1.5 text-[#344B73] hover:text-[#1D4ED8]"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
            </button>
            <span className="px-3 text-xs font-bold text-[#0B1F4B] min-w-[90px] text-center">
              {monthTitle}
            </span>
            <button
              type="button"
              onClick={() => setMonthOffset((m) => Math.min(1, m + 1))}
              aria-label="Bulan berikutnya"
              className="p-1.5 text-[#344B73] hover:text-[#1D4ED8]"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMonthOffset(0)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
          >
            Hari ini
          </button>

          <select
            value={outletFilter}
            onChange={(e) => setOutletFilter(e.target.value)}
            className="h-8 rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs font-semibold text-[#344B73]"
          >
            <option value="Cikole">Cikole</option>
          </select>
        </div>

        {/* Legenda status */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#344B73]">
          {(Object.keys(STATUS_STYLE) as ReservationStatus[]).map((st) => (
            <span key={st} className="inline-flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${STATUS_STYLE[st].dot}`} />
              <span>{STATUS_STYLE[st].label}</span>
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
            <span>Maintenance / Ditutup</span>
          </span>
        </div>
      </div>

      {/* Grid Timeline */}
      {monthOffset !== 0 ? (
        <div className="p-10 text-center space-y-2">
          <div className="text-sm font-bold text-[#0B1F4B]">
            Belum ada jadwal reservasi di {monthTitle}
          </div>
          <p className="text-xs text-[#647DA6]">
            Klik tombol Hari ini untuk kembali ke jadwal aktif bulan Juni 2026.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[1060px]">
            {/* Header tanggal 1..30 */}
            <div className="grid grid-cols-[120px_repeat(30,minmax(30px,1fr))] border-b border-[#E0E9F6] bg-[#F4F8FD]">
              <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#647DA6] border-r border-[#E0E9F6]">
                Kavling
              </div>
              {DAYS_IN_JUNE.map((day) => {
                const isToday = day === 16;
                return (
                  <div
                    key={day}
                    className={`py-2 text-center font-mono-tabular text-[11px] font-bold border-r border-[#EEF4FC] last:border-r-0 ${
                      isToday
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'text-[#647DA6]'
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>

            {/* Baris per kavling */}
            {displayKavlings.map(({ id: kavId, name: kavName }) => {
              const rowReservations = reservations.filter(
                (r) =>
                  r.kavling === kavName &&
                  getJuneDay(r.checkInDate) !== null
              );

              // Susun lane agar blok tanggal bertumpuk tetap terbaca jelas
              const lanes: Reservation[][] = [];
              rowReservations.forEach((res) => {
                const s = getJuneDay(res.checkInDate) || 1;
                const e = getJuneDay(res.checkOutDate) || s + 1;
                let placed = false;
                for (const lane of lanes) {
                  const overlaps = lane.some((other) => {
                    const os = getJuneDay(other.checkInDate) || 1;
                    const oe = getJuneDay(other.checkOutDate) || os + 1;
                    return s < oe && e > os;
                  });
                  if (!overlaps) {
                    lane.push(res);
                    placed = true;
                    break;
                  }
                }
                if (!placed) lanes.push([res]);
              });

              const laneCount = Math.max(1, lanes.length);

              return (
                <div
                  key={kavId}
                  className="grid grid-cols-[120px_1fr] border-b border-[#EEF4FC] last:border-b-0"
                >
                  <div className="px-3 py-3 text-xs font-bold text-[#0B1F4B] border-r border-[#E0E9F6] flex items-center bg-white">
                    {kavName}
                  </div>

                  <div
                    className="relative"
                    style={{ minHeight: `${laneCount * 36 + 10}px` }}
                  >
                    {/* Garis kolom latar + status blokir per tanggal */}
                    <div className="absolute inset-0 grid grid-cols-[repeat(30,minmax(0,1fr))]">
                      {DAYS_IN_JUNE.map((day) => {
                        const iso = `2026-06-${String(day).padStart(2, '0')}`;
                        const dayEntry = kavlingDateStatuses[`${kavId}:${iso}`];
                        const isBlocked = dayEntry && dayEntry.status !== 'Tersedia';
                        const cellBg = isBlocked
                          ? dayEntry.status === 'Maintenance'
                            ? 'bg-[#FFFBEB]'
                            : dayEntry.status === 'Ditutup'
                            ? 'bg-[#FEF2F2]'
                            : 'bg-[#F1F5F9]'
                          : day === 16
                          ? 'bg-[#F8FBFF]'
                          : '';

                        return (
                          <div
                            key={day}
                            title={
                              isBlocked
                                ? `${kavName} (${iso}): ${dayEntry.status} — ${dayEntry.reason}`
                                : undefined
                            }
                            className={`border-r border-[#EEF4FC] last:border-r-0 relative ${cellBg}`}
                          >
                            {isBlocked && (
                              <span
                                className={`block mx-auto mt-1 px-0.5 text-[8px] font-bold text-center truncate ${
                                  dayEntry.status === 'Maintenance'
                                    ? 'text-[#B45309]'
                                    : dayEntry.status === 'Ditutup'
                                    ? 'text-[#B91C1C]'
                                    : 'text-[#475569]'
                                }`}
                              >
                                {dayEntry.status === 'Maintenance'
                                  ? 'MNT'
                                  : dayEntry.status === 'Ditutup'
                                  ? 'TTP'
                                  : 'PNH'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Blok reservasi */}
                    {lanes.map((lane, laneIdx) =>
                      lane.map((r) => {
                        const startDay = getJuneDay(r.checkInDate) || 1;
                        const endDay = getJuneDay(r.checkOutDate) || startDay + 1;
                        const span = Math.max(1, endDay - startDay);
                        const leftPct = ((startDay - 1) / 30) * 100;
                        const widthPct = (span / 30) * 100;
                        const style = STATUS_STYLE[r.status];
                        const shortName = r.guestName.split(' ')[0];

                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => onOpenDetail(r)}
                            title={`${r.bookingCode} · ${r.guestName} · ${r.status}`}
                            style={{
                              left: `calc(${leftPct}% + 2px)`,
                              width: `calc(${widthPct}% - 4px)`,
                              top: `${laneIdx * 34 + 6}px`,
                            }}
                            className={`absolute h-[28px] px-2 rounded-md border text-[10px] font-semibold flex items-center gap-1.5 truncate hover:brightness-95 transition-all z-10 ${style.block}`}
                          >
                            <span className="font-mono-tabular font-bold shrink-0">
                              {r.bookingCode}
                            </span>
                            <span className="truncate">{shortName}</span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Ringkasan bawah */}
      <div className="px-4 py-3 border-t border-[#EEF4FC] bg-[#F8FBFF] flex flex-wrap items-center justify-between gap-2 text-xs text-[#344B73]">
        <span className="font-semibold text-[#0B1F4B]">
          Okupansi Juni 62% · {reservations.length} reservasi
        </span>
        <span className="text-[11px] text-[#647DA6]">
          Klik blok reservasi untuk membuka detail. Sel kuning/merah menandakan status Maintenance/Ditutup.
        </span>
      </div>
    </section>
  );
};
