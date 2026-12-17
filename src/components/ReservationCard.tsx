import React from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  Eye,
  LogIn,
  LogOut,
  MoreHorizontal,
  Send,
  Ticket,
  XCircle,
} from 'lucide-react';
import {
  calcNights,
  formatRupiahNoSpace,
  formatShortIdDate,
  getRemainingAmount,
} from '../data/reservations';
import { Reservation, ReservationStatus } from '../types/reservation';

interface ReservationCardProps {
  reservation: Reservation;
  onOpenDetail: (r: Reservation) => void;
  onAcceptPayment: (r: Reservation) => void;
  onRemindPayment: (r: Reservation) => void;
  onCheckIn: (r: Reservation) => void;
  onCheckOut: (r: Reservation) => void;
  onSendWhatsApp: (r: Reservation) => void;
  onOpenTicket: (r: Reservation) => void;
  onRequestCancel: (r: Reservation) => void;
}

const STATUS_META: Record<
  ReservationStatus,
  { color: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }
> = {
  'Perlu verifikasi': { color: 'text-[#B45309]', Icon: Clock },
  'Belum bayar': { color: 'text-[#B91C1C]', Icon: Clock },
  Terkonfirmasi: { color: 'text-[#1D4ED8]', Icon: CheckCircle2 },
  'Check-in': { color: 'text-[#047857]', Icon: LogIn },
  'Check-out': { color: 'text-[#475569]', Icon: LogOut },
  Dibatalkan: { color: 'text-[#B91C1C]', Icon: XCircle },
};

export const ReservationCard: React.FC<ReservationCardProps> = ({
  reservation,
  onOpenDetail,
  onAcceptPayment,
  onRemindPayment,
  onCheckIn,
  onCheckOut,
  onSendWhatsApp,
  onOpenTicket,
  onRequestCancel,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const remaining = getRemainingAmount(reservation);
  const isPaid = remaining === 0;
  const nights = calcNights(reservation.checkInDate, reservation.checkOutDate);
  const pct =
    reservation.totalAmount > 0
      ? Math.min(100, Math.round((reservation.paidAmount / reservation.totalAmount) * 100))
      : 100;

  const { color: statusColor, Icon: StatusIcon } = STATUS_META[reservation.status];
  const pkgLabel = reservation.addOn
    ? `${reservation.packageName} + ${reservation.addOn}`
    : reservation.packageName;

  return (
    <article className="bg-white border border-[#E0E9F6] rounded-2xl p-[14px] shadow-[0_2px_10px_rgba(12,34,88,0.04)] hover:border-[#93B8F3] hover:shadow-[0_6px_18px_rgba(29,78,216,0.09)] transition-all flex flex-col justify-between">
      <div>
        {/* Baris atas: badge kode booking biru solid + status + tombol ⋯ */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EEF4FC]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#1D4ED8] text-white font-mono-tabular text-[11px] font-bold shrink-0">
              {reservation.bookingCode}
            </span>
            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold truncate ${statusColor}`}>
              <StatusIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
              <span className="truncate">{reservation.status}</span>
            </span>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((p) => !p)}
              aria-label="Menu opsi reservasi"
              className="inline-flex items-center justify-center w-6 h-6 rounded-md text-[#647DA6] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
            >
              <MoreHorizontal className="w-4 h-4" strokeWidth={1.8} />
            </button>

            {menuOpen && (
              <div
                onMouseLeave={() => setMenuOpen(false)}
                className="absolute right-0 top-full mt-1 w-44 bg-white border border-[#E0E9F6] rounded-xl shadow-[0_6px_18px_rgba(12,34,88,0.1)] z-30 py-1.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    onOpenDetail(reservation);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-[#344B73] hover:bg-[#F4F8FD] hover:text-[#1D4ED8]"
                >
                  Lihat detail
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenTicket(reservation);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-[#344B73] hover:bg-[#F4F8FD] hover:text-[#1D4ED8]"
                >
                  Lihat e-tiket
                </button>
                {!isPaid && reservation.status !== 'Dibatalkan' && (
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptPayment(reservation);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
                  >
                    Terima pembayaran
                  </button>
                )}
                {reservation.status !== 'Dibatalkan' &&
                  reservation.status !== 'Check-out' && (
                    <button
                      type="button"
                      onClick={() => {
                        onRequestCancel(reservation);
                        setMenuOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-left text-xs text-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      Batalkan reservasi
                    </button>
                  )}
              </div>
            )}
          </div>
        </div>

        {/* Nama tamu bold 13px + kavling biru di kanan */}
        <div className="pt-2.5 pb-2.5 space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[13px] font-bold text-[#0B1F4B] truncate">
              {reservation.guestName}
            </h3>
            <span className="text-xs font-semibold text-[#1D4ED8] whitespace-nowrap shrink-0">
              {reservation.kavling}
            </span>
          </div>

          {/* Nomor HP (mono) + jumlah tamu */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#647DA6]">
            <span className="font-mono-tabular truncate">
              {reservation.guestPhone}
            </span>
            <span className="whitespace-nowrap shrink-0">
              {reservation.guestCount} tamu
            </span>
          </div>

          {/* Tanggal + QRIS */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#344B73] pt-0.5 tabular-nums">
            <span className="font-semibold">
              {formatShortIdDate(reservation.checkInDate)} →{' '}
              {formatShortIdDate(reservation.checkOutDate)} ({nights}M)
            </span>
            <span className="font-mono-tabular text-[11px] text-[#647DA6]">
              QRIS {reservation.qrisCode}
            </span>
          </div>

          {/* Paket + add-on */}
          <div
            className="text-xs text-[#344B73] truncate"
            title={pkgLabel}
          >
            {pkgLabel}
          </div>
        </div>

        {/* Kotak progress pembayaran */}
        <div className="bg-[#F5F8FE] rounded-xl p-2.5 space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-bold text-[#0B1F4B] font-mono-tabular">
              {formatRupiahNoSpace(reservation.totalAmount)}
            </span>
            {isPaid ? (
              <span className="text-[11px] font-semibold text-[#047857]">
                Lunas
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-[#B45309] font-mono-tabular">
                -{formatRupiahNoSpace(remaining)}
              </span>
            )}
          </div>

          <div className="w-full h-1.5 bg-[#DCE7F5] rounded-full overflow-hidden">
            <div
              className={`h-full ${isPaid ? 'bg-[#059669]' : 'bg-[#1D4ED8]'}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#647DA6] font-mono-tabular">
            <span>DP {formatRupiahNoSpace(reservation.paidAmount)}</span>
            <span>{pct}%</span>
          </div>
        </div>
      </div>

      {/* Footer aksi */}
      <div className="pt-2.5 mt-2.5 border-t border-[#EEF4FC] flex items-center justify-between gap-1.5">
        <div className="min-w-0">
          {reservation.status === 'Perlu verifikasi' ? (
            <button
              type="button"
              onClick={() => onAcceptPayment(reservation)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Terima pembayaran</span>
            </button>
          ) : reservation.status === 'Belum bayar' ? (
            <button
              type="button"
              onClick={() => onRemindPayment(reservation)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors whitespace-nowrap"
            >
              <BellRing className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Ingatkan pelunasan</span>
            </button>
          ) : reservation.status === 'Terkonfirmasi' && !isPaid ? (
            <button
              type="button"
              onClick={() => onAcceptPayment(reservation)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Terima pembayaran</span>
            </button>
          ) : reservation.status === 'Terkonfirmasi' ? (
            <button
              type="button"
              onClick={() => onCheckIn(reservation)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Check-in</span>
            </button>
          ) : reservation.status === 'Check-in' ? (
            <button
              type="button"
              onClick={() => onCheckOut(reservation)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#0B235A] text-white hover:bg-[#123788] transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Check-out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenTicket(reservation)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Kirim e-tiket</span>
            </button>
          )}
        </div>

        {/* Tombol ikon: detail, WhatsApp, tiket */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onOpenDetail(reservation)}
            title="Detail reservasi"
            aria-label="Detail reservasi"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#DCE7F5] bg-white text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => onSendWhatsApp(reservation)}
            title="Kirim WhatsApp"
            aria-label="Kirim WhatsApp"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#C7DDFC] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE]"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => onOpenTicket(reservation)}
            title="E-Tiket"
            aria-label="Lihat E-Tiket"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#DCE7F5] bg-white text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
          >
            <Ticket className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </article>
  );
};
