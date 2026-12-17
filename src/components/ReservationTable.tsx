import React from 'react';
import { CheckCircle2, Eye, LogIn, LogOut, Ticket } from 'lucide-react';
import {
  formatRupiahNoSpace,
  formatShortIdDate,
  getRemainingAmount,
} from '../data/reservations';
import { Reservation } from '../types/reservation';

interface ReservationTableProps {
  reservations: Reservation[];
  onOpenDetail: (r: Reservation) => void;
  onAcceptPayment: (r: Reservation) => void;
  onCheckIn: (r: Reservation) => void;
  onCheckOut: (r: Reservation) => void;
  onOpenTicket: (r: Reservation) => void;
}

export const ReservationTable: React.FC<ReservationTableProps> = ({
  reservations,
  onOpenDetail,
  onAcceptPayment,
  onCheckIn,
  onCheckOut,
  onOpenTicket,
}) => {
  const statusBadge = (status: Reservation['status']) => {
    switch (status) {
      case 'Perlu verifikasi':
        return 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]';
      case 'Belum bayar':
        return 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]';
      case 'Terkonfirmasi':
        return 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]';
      case 'Check-in':
        return 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]';
      case 'Check-out':
        return 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]';
      case 'Dibatalkan':
        return 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]';
    }
  };

  const payBadge = (pay: Reservation['paymentStatus']) => {
    switch (pay) {
      case 'Lunas':
        return 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]';
      case 'DP 50%':
        return 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]';
      case 'Belum bayar':
        return 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]';
    }
  };

  return (
    <div className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EEF4FC] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
              <th className="py-3 px-4 whitespace-nowrap">Kode</th>
              <th className="py-3 px-4 whitespace-nowrap">Tamu</th>
              <th className="py-3 px-4 whitespace-nowrap">Kavling</th>
              <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
              <th className="py-3 px-4 whitespace-nowrap">Status</th>
              <th className="py-3 px-4 whitespace-nowrap">Pembayaran</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Total</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
            {reservations.map((r) => {
              const remaining = getRemainingAmount(r);
              const isPaid = remaining === 0;
              return (
                <tr key={r.id} className="hover:bg-[#F8FBFF] transition-colors">
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#1D4ED8] whitespace-nowrap">
                    {r.bookingCode}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0B1F4B]">
                      {r.guestName}
                    </div>
                    <div className="font-mono-tabular text-[11px] text-[#647DA6]">
                      {r.guestPhone} · {r.guestCount} tamu
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#344B73] whitespace-nowrap">
                    {r.kavling}
                  </td>
                  <td className="py-3 px-4 tabular-nums text-[#344B73] whitespace-nowrap">
                    {formatShortIdDate(r.checkInDate)} →{' '}
                    {formatShortIdDate(r.checkOutDate)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${statusBadge(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${payBadge(
                        r.paymentStatus
                      )}`}
                    >
                      {r.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#0B1F4B] whitespace-nowrap">
                    {formatRupiahNoSpace(r.totalAmount)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {(r.status === 'Perlu verifikasi' ||
                        (r.status === 'Terkonfirmasi' && !isPaid)) && (
                        <button
                          type="button"
                          onClick={() => onAcceptPayment(r)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                          <span>Terima bayar</span>
                        </button>
                      )}
                      {r.status === 'Terkonfirmasi' && isPaid && (
                        <button
                          type="button"
                          onClick={() => onCheckIn(r)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                        >
                          <LogIn className="w-3.5 h-3.5" strokeWidth={1.8} />
                          <span>Check-in</span>
                        </button>
                      )}
                      {r.status === 'Check-in' && (
                        <button
                          type="button"
                          onClick={() => onCheckOut(r)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#0B235A] text-white hover:bg-[#123788]"
                        >
                          <LogOut className="w-3.5 h-3.5" strokeWidth={1.8} />
                          <span>Check-out</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenTicket(r)}
                        title="E-Tiket"
                        className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                      >
                        <Ticket className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenDetail(r)}
                        title="Detail"
                        className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                      >
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
