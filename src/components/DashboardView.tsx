import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  LogIn,
  LogOut,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  formatRupiahNoSpace,
  formatShortIdDate,
  getRemainingAmount,
  REVENUE_TREND_7D,
} from '../data/reservations';
import { AdminScreen, RefundRequest, Reservation } from '../types/reservation';

interface DashboardViewProps {
  reservations: Reservation[];
  refundQueue: RefundRequest[];
  onNavigateScreen: (screen: AdminScreen) => void;
  onOpenPendingPaymentFilter: () => void;
  onOpenVerifyFilter: () => void;
  onSelectReservation: (r: Reservation) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  reservations,
  refundQueue,
  onNavigateScreen,
  onOpenPendingPaymentFilter,
  onOpenVerifyFilter,
  onSelectReservation,
}) => {
  const activeReservations = reservations.filter(
    (r) => r.status !== 'Dibatalkan'
  );
  const kasMasuk = activeReservations.reduce((sum, r) => sum + r.paidAmount, 0);
  const pendingPayments = activeReservations.filter(
    (r) => getRemainingAmount(r) > 0
  );
  const verifyCount = reservations.filter(
    (r) => r.status === 'Perlu verifikasi'
  ).length;
  const openRefunds = refundQueue.filter(
    (rf) =>
      rf.status === 'Perlu ditinjau' || rf.status === 'Butuh approval 2'
  );

  const checkInReadyToday = reservations.filter(
    (r) =>
      r.checkInDate === '2026-06-16' &&
      (r.status === 'Terkonfirmasi' || r.status === 'Belum bayar')
  ).length;
  const checkedInCount = reservations.filter(
    (r) => r.status === 'Check-in'
  ).length;

  const maxTrend = Math.max(...REVENUE_TREND_7D.map((d) => d.value));
  const latestFive = reservations.slice(0, 5);

  const getStatusBadgeClass = (status: Reservation['status']) => {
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

  const getPaymentBadgeClass = (pay: Reservation['paymentStatus']) => {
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
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Selasa, 16 Juni 2026
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Selamat pagi, Adi
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Ringkasan operasional Lembayung Pinus · Outlet Cikole.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateScreen('scan_qr')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] transition-colors h-9"
          >
            <QrCode className="w-4 h-4" strokeWidth={1.8} />
            <span>Scan QR</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateScreen('reservasi')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors h-9"
          >
            <span>Lihat reservasi</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* KPI Strip: 4 Kartu */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Kartu Utama Bergradasi Navy-Biru */}
        <div className="rounded-2xl p-5 bg-gradient-to-br from-[#0B2A6F] via-[#1342A3] to-[#1D4ED8] text-white shadow-[0_2px_10px_rgba(12,34,88,0.12)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-blue-100">
              <Wallet className="w-4 h-4 text-[#67E8F9] shrink-0" strokeWidth={1.8} />
              <span>Kas reservasi masuk</span>
            </div>
            <div className="text-xl font-bold font-mono-tabular mt-2 truncate">
              {formatRupiahNoSpace(kasMasuk)}
            </div>
            <div className="text-xs text-blue-100/90 mt-1">
              {activeReservations.length} reservasi aktif
            </div>
          </div>

          <svg
            width="64"
            height="36"
            viewBox="0 0 64 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M2 28C10 25 14 17 22 19C30 21 34 11 42 13C50 15 54 7 62 5"
              stroke="#67E8F9"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 2. Check-in Hari Ini */}
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#647DA6]">
              Check-in hari ini
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <LogIn className="w-4 h-4" strokeWidth={1.8} />
            </span>
          </div>
          <div className="text-xl font-bold text-[#0B1F4B] font-mono-tabular mt-2">
            {checkedInCount + checkInReadyToday} grup
          </div>
          <div className="text-xs text-[#344B73] mt-1">
            {checkedInCount} sudah check-in · {checkInReadyToday} menunggu
          </div>
        </div>

        {/* 3. Upcoming Check-out */}
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#647DA6]">
              Upcoming check-out
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <LogOut className="w-4 h-4" strokeWidth={1.8} />
            </span>
          </div>
          <div className="text-xl font-bold text-[#0B1F4B] font-mono-tabular mt-2">
            {checkedInCount} unit
          </div>
          <div className="text-xs text-[#344B73] mt-1">
            Sedang menginap aktif
          </div>
        </div>

        {/* 4. Pending Payment Interaktif */}
        <button
          type="button"
          onClick={onOpenPendingPaymentFilter}
          className="text-left bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] hover:border-[#93B8F3] hover:shadow-[0_6px_18px_rgba(29,78,216,0.09)] transition-all flex items-center justify-between gap-3"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#647DA6]">
              <span className="w-7 h-7 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.8} />
              </span>
              <span>Pending payment</span>
            </div>
            <div className="text-xl font-bold text-[#0B1F4B] font-mono-tabular mt-2">
              {pendingPayments.length} tagihan
            </div>
            <div className="text-xs font-semibold text-[#1D4ED8] mt-1">
              Klik untuk memfilter
            </div>
          </div>

          <svg
            width="42"
            height="42"
            viewBox="0 0 42 42"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle
              cx="21"
              cy="21"
              r="16"
              fill="none"
              stroke="#FEF3C7"
              strokeWidth="3.5"
            />
            <circle
              cx="21"
              cy="21"
              r="16"
              fill="none"
              stroke="#D97706"
              strokeWidth="3.5"
              strokeDasharray="100"
              strokeDashoffset="35"
              strokeLinecap="round"
              transform="rotate(-90 21 21)"
            />
          </svg>
        </button>
      </section>

      {/* Baris Konten 1.45fr + 1fr */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5">
        {/* Kiri: Tren Pendapatan 7 Hari */}
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EEF4FC]">
            <div>
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Tren pendapatan
              </h2>
              <p className="text-xs text-[#647DA6] mt-0.5">
                7 hari terakhir · QRIS dan kasir
              </p>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                Total 7 hari
              </div>
              <div className="text-lg font-bold text-[#0B1F4B] font-mono-tabular">
                Rp17.200.369
              </div>
            </div>
          </div>

          <div className="pt-6 pb-1">
            <div className="grid grid-cols-7 gap-3 items-end h-[180px]">
              {REVENUE_TREND_7D.map((item) => {
                const heightPct = Math.round((item.value / maxTrend) * 100);
                return (
                  <div
                    key={item.day}
                    className="flex flex-col items-center justify-end h-full gap-2"
                  >
                    <span className="text-[11px] font-mono-tabular font-semibold text-[#344B73]">
                      {item.label}
                    </span>
                    <div className="w-full max-w-[40px] flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg transition-colors ${
                          item.isToday ? 'bg-[#1D4ED8]' : 'bg-[#DBEAFE]'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-xs font-mono-tabular ${
                        item.isToday
                          ? 'font-bold text-[#1D4ED8]'
                          : 'text-[#647DA6]'
                      }`}
                    >
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 pt-2 border-t border-[#EEF4FC] flex items-center justify-between text-[11px] text-[#647DA6]">
              <span>10–16 Juni 2026</span>
              <span>Hari ini ditandai biru solid</span>
            </div>
          </div>
        </div>

        {/* Kanan: Perlu Tindakan */}
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0B1F4B]">
              Perlu tindakan
            </h2>
            <p className="text-xs text-[#647DA6] mt-0.5">
              Prioritas operasional hari ini
            </p>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={onOpenVerifyFilter}
                className="w-full text-left p-3 rounded-xl border border-[#DCE7F5] hover:border-[#93B8F3] hover:bg-[#F8FBFF] transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1F4B] truncate">
                      Verifikasi bukti pembayaran
                    </div>
                    <div className="text-xs text-[#647DA6] truncate">
                      Alya Rahmawati · DP Rp675.123
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] font-mono-tabular text-[11px] font-bold shrink-0">
                  {verifyCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateScreen('scan_qr')}
                className="w-full text-left p-3 rounded-xl border border-[#DCE7F5] hover:border-[#93B8F3] hover:bg-[#F8FBFF] transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <QrCode className="w-4 h-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1F4B] truncate">
                      Siapkan check-in tamu hari ini
                    </div>
                    <div className="text-xs text-[#647DA6] truncate">
                      Siti &amp; Dimas sudah lunas, tinggal scan QR
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] font-mono-tabular text-[11px] font-bold shrink-0">
                  {checkInReadyToday}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateScreen('refund')}
                className="w-full text-left p-3 rounded-xl border border-[#DCE7F5] hover:border-[#93B8F3] hover:bg-[#F8FBFF] transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <ReceiptText className="w-4 h-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1F4B] truncate">
                      Tinjau antrean refund
                    </div>
                    <div className="text-xs text-[#647DA6] truncate">
                      Fajar Rp525.000 · Intan butuh approval kedua
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] font-mono-tabular text-[11px] font-bold shrink-0">
                  {openRefunds.length}
                </span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-[#EEF4FC] flex items-start gap-2 text-xs text-[#344B73]">
            <CheckCircle2
              className="w-4 h-4 text-[#059669] mt-0.5 shrink-0"
              strokeWidth={1.8}
            />
            <span>
              Semua sistem normal. WhatsApp gateway (GOWA) terhubung dan
              pengiriman e-tiket berjalan.
            </span>
          </div>
        </div>
      </section>

      {/* Tabel Reservasi Terbaru (5 baris pertama: Alya, Bagus, Siti, Budi, Dimas) */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0B1F4B]">
              Reservasi terbaru
            </h2>
            <p className="text-xs text-[#647DA6] mt-0.5">
              Aktivitas terakhir dari situs publik dan front office.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateScreen('reservasi')}
            className="text-xs font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
          >
            Lihat semua
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EEF4FC] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                <th className="py-3 px-5">Tamu &amp; kode</th>
                <th className="py-3 px-4">Kavling</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Pembayaran</th>
                <th className="py-3 px-5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {latestFive.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => onSelectReservation(r)}
                  className="hover:bg-[#F8FBFF] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-5">
                    <div className="font-semibold text-[#0B1F4B]">
                      {r.guestName}
                    </div>
                    <div className="font-mono-tabular text-[11px] text-[#647DA6]">
                      {r.bookingCode}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#344B73]">{r.kavling}</td>
                  <td className="py-3 px-4 tabular-nums text-[#344B73] whitespace-nowrap">
                    {formatShortIdDate(r.checkInDate)} →{' '}
                    {formatShortIdDate(r.checkOutDate)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                        r.status
                      )}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${getPaymentBadgeClass(
                        r.paymentStatus
                      )}`}
                    >
                      {r.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-right font-mono-tabular font-semibold text-[#0B1F4B] whitespace-nowrap">
                    {formatRupiahNoSpace(r.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
