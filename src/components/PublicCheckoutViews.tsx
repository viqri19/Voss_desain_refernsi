import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  Printer,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  calculateBookingPricing,
  formatFullIndonesianDayDate,
  formatRupiahNoSpace,
  formatShortIdDate,
} from '../data/reservations';
import { PublicDraftOrder } from '../types/reservation';
import { QrSvgGraphic } from './ReservationModals';

export type PublicPaymentStatus =
  | 'waiting_payment'
  | 'waiting_verification'
  | 'paid'
  | 'expired';

/* STEPPER 4 LANGKAH (§5.5 & §5.6) */
export const PublicStepper: React.FC<{ currentStep: 1 | 2 | 3 | 4 }> = ({
  currentStep,
}) => {
  const steps = [
    { num: 1, label: 'Pilih jadwal & unit' },
    { num: 2, label: 'Pembayaran' },
    { num: 3, label: 'Verifikasi' },
    { num: 4, label: 'E-tiket' },
  ];

  return (
    <div className="bg-white border border-[#E0E9F6] rounded-2xl px-4 py-3.5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
      <div className="flex items-center justify-between gap-2 overflow-x-auto">
        {steps.map((step, idx) => {
          const isDone = step.num < currentStep;
          const isActive = step.num === currentStep;
          return (
            <React.Fragment key={step.num}>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`w-7 h-7 rounded-full text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-[#1D4ED8] text-white'
                      : isDone
                      ? 'bg-[#EFF6FF] border border-[#1D4ED8] text-[#1D4ED8]'
                      : 'bg-[#F4F8FD] border border-[#DCE7F5] text-[#647DA6]'
                  }`}
                >
                  {isDone ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  ) : (
                    step.num
                  )}
                </span>
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    isActive || isDone ? 'text-[#0B1F4B]' : 'text-[#647DA6]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 min-w-[20px] h-px bg-[#DCE7F5]" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* 5.6 PEMBAYARAN QRIS */
interface PublicPaymentViewProps {
  draft: PublicDraftOrder;
  paymentState: PublicPaymentStatus;
  uploadedProofName: string | null;
  onChangeProofFile: (name: string | null) => void;
  onBackToBooking: () => void;
  onSubmitProof: () => void;
  onSimulateVerify: () => void;
  onSimulateExpire: () => void;
  onRenewQr: () => void;
  onOpenTicket: () => void;
  onNotifyToast: (msg: string) => void;
}

export const PublicPaymentView: React.FC<PublicPaymentViewProps> = ({
  draft,
  paymentState,
  uploadedProofName,
  onChangeProofFile,
  onBackToBooking,
  onSubmitProof,
  onSimulateVerify,
  onSimulateExpire,
  onRenewQr,
  onOpenTicket,
  onNotifyToast,
}) => {
  const [secondsLeft, setSecondsLeft] = React.useState(28 * 60 + 32);

  React.useEffect(() => {
    if (paymentState !== 'waiting_payment') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paymentState]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const pricing = calculateBookingPricing(
    draft.kavlingId,
    draft.packageId,
    draft.addOnIds,
    draft.checkInDate,
    draft.checkOutDate
  );

  const stepperStep: 2 | 3 | 4 =
    paymentState === 'paid'
      ? 4
      : paymentState === 'waiting_verification'
      ? 3
      : 2;

  const handleCopyNominal = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(String(draft.payNowAmount)).catch(() => {});
    }
    onNotifyToast(
      `Nominal ${formatRupiahNoSpace(draft.payNowAmount)} disalin ke clipboard.`
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToBooking}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
          <span>Ubah pilihan kavling</span>
        </button>

        <span
          className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold ${
            paymentState === 'paid'
              ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
              : paymentState === 'waiting_verification'
              ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
              : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
          }`}
        >
          {paymentState === 'paid'
            ? draft.payNowAmount >= draft.totalAmount
              ? 'Lunas'
              : 'DP 50%'
            : paymentState === 'waiting_verification'
            ? 'Menunggu verifikasi'
            : paymentState === 'expired'
            ? 'QR kedaluwarsa'
            : 'Menunggu pembayaran'}
        </span>
      </div>

      <PublicStepper currentStep={stepperStep} />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5 items-start">
        {/* Kolom Kiri */}
        <div className="space-y-4">
          {paymentState === 'waiting_payment' && (
            <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-5">
              {/* Header Kartu QRIS */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EEF4FC]">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <QrCode className="w-5 h-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <h1 className="text-base font-bold text-[#0B1F4B]">
                      Bayar dengan QRIS
                    </h1>
                    <p className="text-xs text-[#647DA6] mt-0.5">
                      Scan dari aplikasi bank atau e-wallet apa pun.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-mono-tabular font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>
                      Sisa waktu {mins}:{secs}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={onSimulateExpire}
                    className="text-[11px] font-medium text-[#647DA6] hover:text-[#1D4ED8] underline"
                  >
                    Simulasi habis
                  </button>
                </div>
              </div>

              {/* Body QRIS */}
              <div className="rounded-2xl bg-[#F8FBFF] border border-[#DCE7F5] p-6 flex flex-col items-center text-center space-y-4">
                <div className="p-3 bg-white border border-[#DCE7F5] rounded-2xl">
                  <QrSvgGraphic code={draft.bookingCode} size={210} />
                </div>

                <div>
                  <div className="text-xs font-bold tracking-wider text-[#0B1F4B]">
                    LEMBAYUNG PINUS
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[#647DA6] mt-0.5">
                    NMID ID1026••••• · QR demo prototipe
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="font-mono-tabular text-[34px] font-extrabold text-[#0B1F4B] leading-none">
                      {formatRupiahNoSpace(draft.payNowAmount)}
                    </span>
                    <span className="inline-flex items-center rounded-md px-2 py-1 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                      DP 50%
                    </span>
                  </div>
                  <div className="text-xs text-[#647DA6]">
                    Kode unik Rp{draft.uniqueCode} sudah termasuk
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyNominal}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                  >
                    <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Salin nominal</span>
                  </button>
                </div>
              </div>

              {/* Cara bayar */}
              <div className="rounded-xl bg-[#F4F8FE] border border-[#DCE7F5] p-4 space-y-2">
                <div className="text-xs font-bold text-[#0B1F4B]">Cara bayar</div>
                <ol className="space-y-1.5 text-xs text-[#344B73]">
                  <li>
                    <span className="font-mono-tabular font-bold text-[#1D4ED8] mr-1.5">
                      1.
                    </span>
                    Buka aplikasi m-banking atau e-wallet, lalu pilih menu Scan
                    QRIS.
                  </li>
                  <li>
                    <span className="font-mono-tabular font-bold text-[#1D4ED8] mr-1.5">
                      2.
                    </span>
                    Pastikan nama merchant LEMBAYUNG PINUS dan nominal persis{' '}
                    <span className="font-mono-tabular font-semibold">
                      {formatRupiahNoSpace(draft.payNowAmount)}
                    </span>
                    .
                  </li>
                  <li>
                    <span className="font-mono-tabular font-bold text-[#1D4ED8] mr-1.5">
                      3.
                    </span>
                    Simpan tangkapan layar bukti bayar dan unggah pada formulir
                    di bawah.
                  </li>
                </ol>
              </div>

              {/* Peringatan amber */}
              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 flex items-start gap-2.5 text-xs text-[#B45309]">
                <AlertTriangle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  strokeWidth={1.8}
                />
                <span>
                  Bayar hanya ke QR di halaman ini. VOSS dan admin tidak pernah
                  meminta transfer ke rekening pribadi. Nominal harus sama
                  persis agar pembayaran mudah dicocokkan.
                </span>
              </div>

              {/* Area upload bukti pembayaran */}
              <div className="space-y-3">
                {uploadedProofName ? (
                  <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileCheck2
                        className="w-4 h-4 text-[#1D4ED8] shrink-0"
                        strokeWidth={1.8}
                      />
                      <span className="text-xs font-mono-tabular font-semibold text-[#0B1F4B] truncate">
                        {uploadedProofName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChangeProofFile(null)}
                      aria-label="Hapus file bukti"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                      <span>Hapus</span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#B9D0F2] bg-[#F8FBFF] p-5 text-center space-y-2.5">
                    <span className="w-10 h-10 rounded-xl bg-white border border-[#DCE7F5] text-[#1D4ED8] inline-flex items-center justify-center">
                      <Upload className="w-5 h-5" strokeWidth={1.8} />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[#0B1F4B]">
                        Unggah bukti pembayaran
                      </div>
                      <div className="text-[11px] text-[#647DA6] mt-0.5">
                        JPG, PNG, atau PDF · maks. 5 MB
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] cursor-pointer">
                        <span>Pilih file</span>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) onChangeProofFile(f.name);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeProofFile('bukti-transfer-alya.jpg')
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE]"
                      >
                        Pakai file contoh
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (!uploadedProofName) {
                      onChangeProofFile('bukti-transfer-alya.jpg');
                    }
                    onSubmitProof();
                  }}
                  className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                >
                  <span>Kirim bukti pembayaran</span>
                </button>
              </div>
            </div>
          )}

          {paymentState === 'waiting_verification' && (
            <div className="bg-[#EFF6FF] border border-[#C7DDFC] rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#0B1F4B]">
                    Bukti pembayaran diterima
                  </h2>
                  <p className="text-xs text-[#344B73] mt-1 leading-relaxed">
                    Admin akan memeriksa bukti dalam 1×24 jam. E-tiket dikirim
                    via WhatsApp &amp; email setelah terverifikasi.
                  </p>
                  {uploadedProofName && (
                    <div className="mt-2 text-xs font-mono-tabular text-[#1D4ED8] font-semibold">
                      File: {uploadedProofName}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onSimulateVerify}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />
                  <span>Simulasikan verifikasi</span>
                </button>
              </div>
            </div>
          )}

          {paymentState === 'paid' && (
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#A7F3D0] text-[#059669] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#047857]">
                    Pembayaran terverifikasi
                  </h2>
                  <p className="text-xs text-[#0B1F4B] mt-1">
                    Pembayaran sebesar{' '}
                    <span className="font-mono-tabular font-bold">
                      {formatRupiahNoSpace(draft.payNowAmount)}
                    </span>{' '}
                    untuk kode booking{' '}
                    <span className="font-mono-tabular font-bold">
                      {draft.bookingCode}
                    </span>{' '}
                    telah dikonfirmasi.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenTicket}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857]"
              >
                <span>Lihat e-tiket</span>
              </button>
            </div>
          )}

          {paymentState === 'expired' && (
            <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#B45309]">
                    QR kedaluwarsa
                  </h2>
                  <p className="text-xs text-[#344B73] mt-1">
                    Batas waktu pembayaran QRIS telah habis. Buat kode QR baru
                    untuk melanjutkan pembayaran reservasi ini.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSecondsLeft(28 * 60 + 32);
                  onRenewQr();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Buat QR baru</span>
              </button>
            </div>
          )}
        </div>

        {/* Kolom Kanan: Ringkasan Pesanan */}
        <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4 lg:sticky lg:top-[84px]">
          <div>
            <h2 className="text-base font-bold text-[#0B1F4B]">
              Ringkasan pesanan
            </h2>
            <p className="text-xs text-[#647DA6] mt-0.5">
              {pricing.kav.name} · {pricing.nights} malam
            </p>
          </div>

          <div className="space-y-2 text-[13px] pt-3 border-t border-[#EEF4FC]">
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Pemesan</span>
              <span className="font-semibold text-[#0B1F4B]">
                {draft.guestName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Tanggal</span>
              <span className="font-semibold text-[#0B1F4B] tabular-nums">
                {formatShortIdDate(draft.checkInDate)} →{' '}
                {formatShortIdDate(draft.checkOutDate, true)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Tamu</span>
              <span className="font-medium text-[#0B1F4B]">
                {draft.guestCount} tamu
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Paket</span>
              <span className="font-medium text-[#0B1F4B] text-right">
                {pricing.pkg.name}
              </span>
            </div>
            {pricing.addOnItems.length > 0 && (
              <div className="flex justify-between">
                <span className="text-[#647DA6]">Tambahan</span>
                <span className="font-medium text-[#344B73] text-right">
                  {pricing.addOnItems.map((a) => a.label).join(', ')}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-1.5 text-[13px] pt-3 border-t border-[#EEF4FC]">
            <div className="flex justify-between">
              <span className="text-[#647DA6]">
                {pricing.kav.name} · {pricing.nights} malam
              </span>
              <span className="font-mono-tabular text-[#0B1F4B]">
                {formatRupiahNoSpace(pricing.kavlingTotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">{pricing.pkg.name}</span>
              <span className="font-mono-tabular text-[#0B1F4B]">
                {pricing.packageTotal === 0
                  ? 'Gratis'
                  : formatRupiahNoSpace(pricing.packageTotal)}
              </span>
            </div>
            {pricing.addOnItems.map((a) => (
              <div key={a.id} className="flex justify-between">
                <span className="text-[#647DA6]">{a.label}</span>
                <span className="font-mono-tabular text-[#0B1F4B]">
                  {formatRupiahNoSpace(a.subtotal)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-[#EEF4FC]">
              <span className="text-[#647DA6]">Subtotal</span>
              <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                {formatRupiahNoSpace(draft.subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Kode unik</span>
              <span className="font-mono-tabular text-[#0B1F4B]">
                Rp{draft.uniqueCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">Total</span>
              <span className="font-mono-tabular font-bold text-[#0B1F4B]">
                {formatRupiahNoSpace(draft.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647DA6]">DP 50%</span>
              <span className="font-mono-tabular text-[#0B1F4B]">
                {formatRupiahNoSpace(draft.dpAmount)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#EEF4FC] font-bold text-[#1D4ED8]">
              <span>Bayar sekarang</span>
              <span className="font-mono-tabular">
                {formatRupiahNoSpace(draft.payNowAmount)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#647DA6]">
              <span>Sisa pelunasan</span>
              <span className="font-mono-tabular">
                {formatRupiahNoSpace(draft.remainingAmount)}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-[#647DA6] pt-2 border-t border-[#EEF4FC]">
            Pembayaran diverifikasi manual oleh admin pada MVP.
          </p>
        </aside>
      </div>
    </div>
  );
};

/* 5.7 E-TIKET */
interface PublicTicketViewProps {
  draft: PublicDraftOrder;
  onBackToPayment: () => void;
}

export const PublicTicketView: React.FC<PublicTicketViewProps> = ({
  draft,
  onBackToPayment,
}) => {
  const pricing = calculateBookingPricing(
    draft.kavlingId,
    draft.packageId,
    draft.addOnIds,
    draft.checkInDate,
    draft.checkOutDate
  );

  const packageSummary =
    pricing.addOnItems.length > 0
      ? `${pricing.pkg.name} + ${pricing.addOnItems
          .map((a) => a.label)
          .join(', ')}`
      : pricing.pkg.name;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={onBackToPayment}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
          <span>Kembali ke pembayaran</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
        >
          <Printer className="w-4 h-4" strokeWidth={1.8} />
          <span>Cetak / simpan PDF</span>
        </button>
      </div>

      {/* Kartu Tiket max-w-3xl */}
      <article className="max-w-3xl mx-auto bg-white border border-[#E0E9F6] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
        {/* Header Tiket: Navy Solid #0B235A */}
        <div className="bg-[#0B235A] text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-sm font-bold text-white">
                Lembayung Pinus
              </span>
              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#ECFDF5] text-[#047857]">
                Terkonfirmasi
              </span>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200">
                E-TIKET CAMPING
              </div>
              <h1 className="text-2xl font-extrabold text-white mt-0.5">
                {pricing.kav.name}
              </h1>
              <p className="text-xs text-blue-100 mt-0.5">
                {pricing.kav.lahan} · {pricing.kav.spot} · Cikole, Lembang
              </p>
            </div>
          </div>

          <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/15 shrink-0">
            <div className="text-[10px] uppercase tracking-[0.14em] text-blue-200">
              Kode booking
            </div>
            <div className="font-mono-tabular text-lg font-bold text-white mt-0.5">
              {draft.bookingCode}
            </div>
          </div>
        </div>

        {/* Body Grid: 1fr + 230px */}
        <div className="p-6 sm:p-7 grid grid-cols-1 md:grid-cols-[1fr_230px] gap-6">
          {/* Kiri */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Nama tamu
                </div>
                <div className="text-sm font-bold text-[#0B1F4B] mt-1">
                  {draft.guestName} · {draft.guestCount} orang
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Paket
                </div>
                <div className="text-sm font-bold text-[#0B1F4B] mt-1">
                  {packageSummary}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#E0E9F6] space-y-2 text-[13px]">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[#647DA6]">Check-in</span>
                <span className="font-semibold text-[#0B1F4B]">
                  {formatFullIndonesianDayDate(draft.checkInDate)} · 14.00 WIB
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[#647DA6]">Check-out</span>
                <span className="font-semibold text-[#0B1F4B]">
                  {formatFullIndonesianDayDate(draft.checkOutDate)} · 12.00 WIB
                </span>
              </div>
            </div>

            <div className="text-xs text-[#344B73] leading-relaxed">
              <strong>Lokasi pos:</strong> Jalan Tangkuban Perahu KM 8, Cikole,
              Lembang. Tunjukkan e-tiket ini di pos check-in. QR yang sama
              dipakai untuk check-in dan check-out.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]">
                <div className="text-[11px] font-semibold text-[#047857]">
                  Sudah dibayar (DP 50%)
                </div>
                <div className="text-base font-bold font-mono-tabular text-[#047857] mt-0.5">
                  {formatRupiahNoSpace(draft.payNowAmount)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
                <div className="text-[11px] font-semibold text-[#B45309]">
                  Sisa pelunasan · H-3
                </div>
                <div className="text-base font-bold font-mono-tabular text-[#B45309] mt-0.5">
                  {formatRupiahNoSpace(draft.remainingAmount)}
                </div>
              </div>
            </div>
          </div>

          {/* Kanan: QR Box 170px */}
          <div className="space-y-3">
            <div className="bg-white border border-[#DCE7F5] rounded-2xl p-4 flex flex-col items-center text-center space-y-2.5">
              <QrSvgGraphic code={draft.bookingCode} size={170} />
              <div className="text-xs font-semibold text-[#0B1F4B]">
                Scan QR saat check-in
              </div>
              <div className="font-mono-tabular text-xs font-bold text-[#1D4ED8]">
                {draft.bookingCode}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] text-[11px] text-[#1D4ED8] leading-relaxed">
              Jangan bagikan QR ini ke orang lain. Petugas hanya akan memindai
              QR dan mencocokkan nama tamu.
            </div>
          </div>
        </div>

        {/* Footer Tiket */}
        <div className="px-6 py-3.5 border-t border-[#E0E9F6] bg-[#F4F8FE] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#344B73]">
            Dibayar via QRIS · kode unik{' '}
            <span className="font-mono-tabular font-semibold">
              Rp{draft.uniqueCode}
            </span>
          </span>
          <div className="px-2 py-1 rounded-md bg-[#0B235A] flex items-center">
            <img
              src="/assets/aistudio/logo-voss_042fd097.png"
              alt="VOSS"
              referrerPolicy="no-referrer"
              className="h-5 w-auto object-contain"
            />
          </div>
        </div>
      </article>

      <p className="max-w-3xl mx-auto text-center text-xs text-[#647DA6]">
        Prototipe e-tiket VOSS. Pada implementasi nyata, QR ditandatangani
        server dan tervalidasi saat scan di pos check-in.
      </p>
    </div>
  );
};
