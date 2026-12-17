import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileImage,
  LogIn,
  LogOut,
  Send,
  Ticket,
  X,
  XCircle,
} from 'lucide-react';
import {
  calcNights,
  formatRupiahNoSpace,
  formatShortIdDate,
  getRemainingAmount,
  KAVLING_OPTIONS,
  PACKAGES_CATALOG,
} from '../data/reservations';
import { Reservation } from '../types/reservation';

/* 1. SVG QR CODE GENERATOR (Tanpa gambar eksternal) */
export const QrSvgGraphic: React.FC<{ code: string; size?: number }> = ({
  code,
  size = 76,
}) => {
  // Deterministik sederhana berbasis karakter kode agar tiap tiket tampak unik
  const seed = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cells = [
    [3, 1], [4, 1], [5, 1], [3, 3], [4, 4], [5, 3],
    [1, 3], [2, 4], [4, 5], [5, 5], [3, 6], [6, 4],
  ];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      aria-label={`QR Tiket ${code}`}
      className="text-[#0B1F4B]"
    >
      <rect x="2" y="2" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4.5" y="4.5" width="2" height="2" fill="currentColor" />
      <rect x="19" y="2" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="21.5" y="4.5" width="2" height="2" fill="currentColor" />
      <rect x="2" y="19" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4.5" y="21.5" width="2" height="2" fill="currentColor" />
      <rect x="12" y="12" width="4" height="4" fill="#1D4ED8" />
      {cells.map(([cx, cy], idx) => (
        <rect
          key={idx}
          x={11 + ((cx + seed) % 14)}
          y={10 + ((cy + seed * (idx + 1)) % 15)}
          width="1.8"
          height="1.8"
          fill="currentColor"
        />
      ))}
    </svg>
  );
};

/* 2. DRAWER DETAIL RESERVASI (420px kanan, rounded-l-[20px], tanpa blur) */
interface DetailDrawerProps {
  reservation: Reservation;
  onClose: () => void;
  onAcceptPayment: (r: Reservation) => void;
  onCheckIn: (r: Reservation) => void;
  onCheckOut: (r: Reservation) => void;
  onSendTicket: (r: Reservation) => void;
  onConfirmCancel: (r: Reservation) => void;
}

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  reservation,
  onClose,
  onAcceptPayment,
  onCheckIn,
  onCheckOut,
  onSendTicket,
  onConfirmCancel,
}) => {
  const [confirmCancelOpen, setConfirmCancelOpen] = React.useState(false);
  const remaining = getRemainingAmount(reservation);
  const isPaid = remaining === 0;
  const nights = calcNights(reservation.checkInDate, reservation.checkOutDate);

  const badgeClass =
    reservation.status === 'Perlu verifikasi'
      ? 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
      : reservation.status === 'Belum bayar' || reservation.status === 'Dibatalkan'
      ? 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
      : reservation.status === 'Check-in'
      ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
      : reservation.status === 'Check-out'
      ? 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
      : 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]';

  return (
    <div className="fixed inset-0 z-50 bg-[#091D4A]/35 flex justify-end">
      <div className="bg-white w-full max-w-[420px] h-full border-l border-[#E0E9F6] rounded-l-[20px] shadow-[0_6px_24px_rgba(12,34,88,0.14)] flex flex-col overflow-hidden">
        {/* Header Drawer */}
        <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#1D4ED8] text-white font-mono-tabular text-xs font-bold">
              {reservation.bookingCode}
            </span>
            <span
              className={`inline-flex items-center rounded-md px-2 py-1 text-[11px] font-semibold ${badgeClass}`}
            >
              {reservation.status}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] flex items-center justify-center"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Isi Drawer */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Data Tamu & Kavling */}
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-[#0B1F4B]">
                {reservation.guestName}
              </h2>
              <p className="text-xs font-mono-tabular text-[#647DA6] mt-0.5">
                {reservation.guestPhone} · QRIS {reservation.qrisCode}
              </p>
            </div>

            <div className="bg-[#F4F8FD] border border-[#E0E9F6] rounded-2xl p-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <span className="text-[#647DA6]">Kavling</span>
                <span className="font-semibold text-[#1D4ED8]">
                  {reservation.kavling} ({reservation.spotArea})
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#647DA6]">Tanggal</span>
                <span className="font-semibold text-[#0B1F4B] tabular-nums">
                  {formatShortIdDate(reservation.checkInDate)} →{' '}
                  {formatShortIdDate(reservation.checkOutDate, true)} ({nights}M)
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#647DA6]">Tamu</span>
                <span className="font-semibold text-[#0B1F4B]">
                  {reservation.guestCount} orang
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#647DA6]">Paket</span>
                <span className="font-semibold text-[#0B1F4B] text-right">
                  {reservation.packageName}
                </span>
              </div>
              {reservation.addOn && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#647DA6]">Add-on</span>
                  <span className="font-medium text-[#344B73] text-right">
                    {reservation.addOn}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <span className="text-[#647DA6]">Sumber booking</span>
                <span className="font-medium text-[#344B73] text-right">
                  {reservation.source}
                  {reservation.submittedAt ? ` · ${reservation.submittedAt}` : ''}
                </span>
              </div>
            </div>

            {reservation.notes && (
              <div className="p-3 rounded-xl border border-[#E0E9F6] bg-white text-xs text-[#344B73]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] block mb-1">
                  Catatan tamu
                </span>
                {reservation.notes}
              </div>
            )}
          </div>

          {/* Ringkasan Pembayaran */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
              Ringkasan pembayaran
            </div>
            <div className="border border-[#E0E9F6] rounded-2xl p-4 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#647DA6]">Total tagihan</span>
                <span className="font-mono-tabular font-bold text-[#0B1F4B]">
                  {formatRupiahNoSpace(reservation.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#647DA6]">Sudah dibayar</span>
                <span className="font-mono-tabular font-semibold text-[#047857]">
                  {formatRupiahNoSpace(reservation.paidAmount)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#EEF4FC] flex justify-between">
                <span className="font-semibold text-[#0B1F4B]">Sisa tagihan</span>
                <span
                  className={`font-mono-tabular font-bold ${
                    isPaid ? 'text-[#047857]' : 'text-[#B45309]'
                  }`}
                >
                  {isPaid ? 'Lunas' : formatRupiahNoSpace(remaining)}
                </span>
              </div>
            </div>
          </div>

          {/* Bukti Pembayaran */}
          {reservation.paymentProofFile && (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                Bukti pembayaran
              </div>
              <div className="border border-[#E0E9F6] rounded-2xl p-3 bg-[#F4F8FD] flex items-center gap-3">
                {/* Thumbnail Bukti Transfer SVG */}
                <div className="w-14 h-14 rounded-xl bg-white border border-[#DCE7F5] flex items-center justify-center shrink-0">
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                    <rect x="6" y="4" width="24" height="28" rx="3" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
                    <line x1="10" y1="11" x2="26" y2="11" stroke="#1D4ED8" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="10" y1="16" x2="22" y2="16" stroke="#93B8F3" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="10" y1="21" x2="19" y2="21" stroke="#93B8F3" strokeWidth="1.5" strokeLinecap="round" />
                    <circle cx="24" cy="24" r="4" fill="#059669" />
                    <path d="M22.2 24L23.5 25.3L25.8 22.8" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F4B] truncate">
                    <FileImage className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" strokeWidth={1.8} />
                    <span className="truncate">{reservation.paymentProofFile}</span>
                  </div>
                  <div className="text-[11px] text-[#647DA6] mt-0.5">
                    Transfer masuk · {formatRupiahNoSpace(reservation.paidAmount)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Timeline Aktivitas */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
              Timeline aktivitas
            </div>
            <div className="space-y-3 border-l border-[#DCE7F5] pl-4 ml-1.5">
              {reservation.timeline.map((t) => (
                <div key={t.id} className="text-xs">
                  <div className="font-bold text-[#0B1F4B]">{t.title}</div>
                  <div className="text-[#344B73] mt-0.5">{t.detail}</div>
                  <div className="text-[11px] text-[#647DA6] mt-0.5">
                    {t.time} · {t.actor}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Konfirmasi Pembatalan Inline */}
          {confirmCancelOpen && (
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-2.5">
              <div className="flex items-start gap-2 text-xs text-[#B91C1C]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.8} />
                <div>
                  <div className="font-bold">Konfirmasi pembatalan</div>
                  <div className="mt-0.5">
                    Reservasi {reservation.bookingCode} akan dibatalkan dan kavling
                    dibuka kembali.
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmCancelOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirmCancel(reservation);
                    setConfirmCancelOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                >
                  Ya, batalkan
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Aksi */}
        <div className="p-4 border-t border-[#EEF4FC] bg-[#F4F8FD] space-y-2">
          <div className="flex items-center gap-2">
            {(!isPaid || reservation.status === 'Perlu verifikasi') &&
              reservation.status !== 'Dibatalkan' && (
                <button
                  type="button"
                  onClick={() => onAcceptPayment(reservation)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />
                  <span>Terima pembayaran</span>
                </button>
              )}

            {reservation.status === 'Terkonfirmasi' && isPaid && (
              <button
                type="button"
                onClick={() => onCheckIn(reservation)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                <LogIn className="w-4 h-4" strokeWidth={1.8} />
                <span>Check-in tamu</span>
              </button>
            )}

            {reservation.status === 'Check-in' && (
              <button
                type="button"
                onClick={() => onCheckOut(reservation)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#0B235A] text-white hover:bg-[#123788]"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.8} />
                <span>Proses check-out</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSendTicket(reservation)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
            >
              <Send className="w-4 h-4" strokeWidth={1.8} />
              <span>Kirim e-tiket</span>
            </button>
          </div>

          {reservation.status !== 'Dibatalkan' &&
            reservation.status !== 'Check-out' &&
            !confirmCancelOpen && (
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Batalkan reservasi</span>
              </button>
            )}
        </div>
      </div>
    </div>
  );
};

/* 3. MODAL RESERVASI BARU (Front Office) */
interface NewReservationModalProps {
  onClose: () => void;
  onSubmit: (payload: {
    guestName: string;
    guestPhone: string;
    guestCount: number;
    kavlingId: string;
    packageName: string;
    checkInDate: string;
    checkOutDate: string;
    paidAmount: number;
    notes: string;
  }) => void;
}

export const NewReservationModal: React.FC<NewReservationModalProps> = ({
  onClose,
  onSubmit,
}) => {
  const [guestName, setGuestName] = React.useState('');
  const [guestPhone, setGuestPhone] = React.useState('');
  const [guestCount, setGuestCount] = React.useState(4);
  const [kavlingId, setKavlingId] = React.useState(KAVLING_OPTIONS[0].id);
  const [packageName, setPackageName] = React.useState(PACKAGES_CATALOG[0].name);
  const [checkInDate, setCheckInDate] = React.useState('2026-06-16');
  const [checkOutDate, setCheckOutDate] = React.useState('2026-06-18');
  const [paidAmount, setPaidAmount] = React.useState(675000);
  const [notes, setNotes] = React.useState('');

  const kav = KAVLING_OPTIONS.find((k) => k.id === kavlingId) || KAVLING_OPTIONS[0];
  const pkg = PACKAGES_CATALOG.find((p) => p.name === packageName) || PACKAGES_CATALOG[0];
  const nights = calcNights(checkInDate, checkOutDate);
  const total = Math.max(250000, (kav.pricePerNight + pkg.pricePerNight) * nights);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim()) return;
    onSubmit({
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestCount,
      kavlingId,
      packageName,
      checkInDate,
      checkOutDate,
      paidAmount: Math.min(paidAmount, total),
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E0E9F6] rounded-[20px] w-full max-w-lg shadow-[0_8px_24px_rgba(12,34,88,0.16)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0B1F4B]">
              Buat reservasi baru
            </h2>
            <p className="text-xs text-[#647DA6]">
              Pencatatan booking langsung dari front office Lembayung Pinus
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] flex items-center justify-center"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Nama tamu
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Nama lengkap tamu"
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Nomor WhatsApp
              </label>
              <input
                type="text"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Kavling
              </label>
              <select
                value={kavlingId}
                onChange={(e) => setKavlingId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
              >
                {KAVLING_OPTIONS.map((k) => (
                  <option
                    key={k.id}
                    value={k.id}
                    disabled={k.remainingSlots === 0}
                  >
                    {k.name} · {k.lahan} ({k.spot})
                    {k.remainingSlots === 0 ? ' — Penuh' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Paket menginap
              </label>
              <select
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
              >
                {PACKAGES_CATALOG.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Check-in
              </label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Check-out
              </label>
              <input
                type="date"
                value={checkOutDate}
                min={checkInDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Jumlah tamu
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value) || 1)}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#647DA6]">
                Total ({nights} malam)
              </div>
              <div className="text-base font-bold font-mono-tabular text-[#1D4ED8]">
                {formatRupiahNoSpace(total)}
              </div>
            </div>
            <div className="w-44">
              <label className="block text-[11px] font-semibold text-[#344B73] mb-1">
                Nominal masuk awal (Rp)
              </label>
              <input
                type="number"
                min={0}
                max={total}
                step={50000}
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value) || 0)}
                className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-sm font-mono-tabular text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
              Catatan
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Kebutuhan tambahan tamu..."
              className="w-full rounded-lg border border-[#DCE7F5] bg-white p-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
            >
              Simpan reservasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 4. MODAL E-TIKET VOSS */
interface TicketModalProps {
  reservation: Reservation;
  onClose: () => void;
  onSendWhatsApp: (r: Reservation) => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({
  reservation,
  onClose,
  onSendWhatsApp,
}) => {
  const remaining = getRemainingAmount(reservation);

  return (
    <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E0E9F6] rounded-[20px] w-full max-w-md shadow-[0_8px_24px_rgba(12,34,88,0.16)] overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#091D4A] to-[#1D4ED8] text-white flex items-center justify-between">
          <img
            src="/assets/aistudio/logo-voss_042fd097.png"
            alt="VOSS Virtual One-Stop System"
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain"
          />
          <div className="text-right">
            <div className="text-[11px] text-blue-100">E-Tiket Resmi</div>
            <div className="font-mono-tabular text-sm font-bold">
              {reservation.bookingCode}
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-dashed border-[#DCE7F5]">
            <div>
              <div className="text-xs text-[#647DA6]">
                Lembayung Pinus · Cikole
              </div>
              <h3 className="text-base font-bold text-[#0B1F4B] mt-0.5">
                {reservation.guestName}
              </h3>
              <div className="text-xs text-[#344B73] font-mono-tabular mt-0.5">
                {reservation.guestPhone} · {reservation.guestCount} tamu
              </div>
            </div>
            <div className="p-1.5 rounded-xl border border-[#DCE7F5] bg-[#F4F8FD] shrink-0">
              <QrSvgGraphic code={reservation.bookingCode} size={64} />
            </div>
          </div>

          <div className="space-y-2 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Kavling</span>
              <span className="font-bold text-[#1D4ED8]">
                {reservation.kavling}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Tanggal</span>
              <span className="font-semibold text-[#0B1F4B] tabular-nums">
                {formatShortIdDate(reservation.checkInDate)} →{' '}
                {formatShortIdDate(reservation.checkOutDate, true)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Paket</span>
              <span className="font-medium text-[#0B1F4B]">
                {reservation.packageName}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#EEF4FC]">
              <span className="text-[#647DA6]">Status bayar</span>
              <span
                className={`font-mono-tabular font-bold ${
                  remaining === 0 ? 'text-[#047857]' : 'text-[#B45309]'
                }`}
              >
                {remaining === 0
                  ? 'Lunas'
                  : `Sisa ${formatRupiahNoSpace(remaining)}`}
              </span>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSendWhatsApp(reservation)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
            >
              <Ticket className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Kirim e-tiket WA</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
