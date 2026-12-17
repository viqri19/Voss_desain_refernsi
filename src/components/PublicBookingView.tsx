import React from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  HelpCircle,
  QrCode,
  ShieldCheck,
  Star,
  TreePine,
  Users,
  X,
} from 'lucide-react';
import {
  ADDON_OPTIONS,
  calculateBookingPricing,
  formatRupiahNoSpace,
  KAVLING_OPTIONS,
  PACKAGES_CATALOG,
} from '../data/reservations';
import { PublicDraftOrder, PublicScreen } from '../types/reservation';
import {
  PublicPaymentStatus,
  PublicPaymentView,
  PublicStepper,
  PublicTicketView,
} from './PublicCheckoutViews';

interface PublicBookingViewProps {
  onBackToAdmin: () => void;
  onSyncPublicBooking: (
    draft: PublicDraftOrder,
    state: PublicPaymentStatus,
    proofFile: string | null
  ) => void;
  onNotifyToast: (msg: string) => void;
}

const FlatCampingSvg: React.FC = () => (
  <svg
    viewBox="0 0 420 260"
    className="w-full h-[260px] rounded-xl bg-[#F4F8FD]"
    aria-label="Ilustrasi area camping Lembayung Pinus"
  >
    <rect width="420" height="260" fill="#F4F8FD" />
    {/* Bukit */}
    <path
      d="M0 190 Q95 145 215 180 T420 168 L420 260 L0 260 Z"
      fill="#DBEAFE"
    />
    <path
      d="M0 212 Q130 185 265 206 T420 196 L420 260 L0 260 Z"
      fill="#C7DDFC"
    />
    {/* Matahari solid */}
    <circle cx="348" cy="64" r="24" fill="#FFFFFF" stroke="#DCE7F5" strokeWidth="1.5" />
    <circle cx="348" cy="64" r="16" fill="#DBEAFE" />

    {/* Pohon pinus kiri */}
    <g fill="#0B235A">
      <polygon points="62,76 38,136 86,136" />
      <polygon points="62,108 32,174 92,174" />
      <rect x="58" y="174" width="8" height="28" />
    </g>
    <g fill="#1D4ED8">
      <polygon points="108,104 90,152 126,152" />
      <polygon points="108,128 84,180 132,180" />
      <rect x="105" y="180" width="6" height="22" fill="#0B235A" />
    </g>

    {/* Pohon pinus kanan */}
    <g fill="#0B235A">
      <polygon points="368,94 346,148 390,148" />
      <polygon points="368,124 340,182 396,182" />
      <rect x="364" y="182" width="8" height="24" />
    </g>

    {/* Tenda camping */}
    <polygon points="215,102 142,204 288,204" fill="#1D4ED8" />
    <polygon points="215,102 215,204 288,204" fill="#0B235A" />
    <polygon points="215,140 190,204 240,204" fill="#FFFFFF" />
    <rect x="128" y="204" width="174" height="8" rx="3" fill="#0B235A" />
    <rect x="0" y="212" width="420" height="48" fill="#E0E9F6" />
  </svg>
);

export const PublicBookingView: React.FC<PublicBookingViewProps> = ({
  onBackToAdmin,
  onSyncPublicBooking,
  onNotifyToast,
}) => {
  const [publicScreen, setPublicScreen] =
    React.useState<PublicScreen>('booking');
  const [helpOpen, setHelpOpen] = React.useState(false);

  // Form states defaulting to §6.4 example (Pinus 01, 2 malam, Tenda Lengkap, Extra Bed)
  const [checkInDate, setCheckInDate] = React.useState('2026-06-24');
  const [checkOutDate, setCheckOutDate] = React.useState('2026-06-26');
  const [guestCount, setGuestCount] = React.useState(2);
  const [guestName, setGuestName] = React.useState('Alya Rahmawati');
  const [guestPhone, setGuestPhone] = React.useState('0812-1144-4821');
  const [kavlingId, setKavlingId] = React.useState('pinus-01');
  const [packageId, setPackageId] = React.useState('tenda-lengkap');
  const [addOnIds, setAddOnIds] = React.useState<string[]>(['extra-bed']);
  const [notes, setNotes] = React.useState(
    'Minta kavling yang dekat dengan toilet.'
  );

  // Payment & Ticket state
  const [paymentState, setPaymentState] =
    React.useState<PublicPaymentStatus>('waiting_payment');
  const [uploadedProofName, setUploadedProofName] = React.useState<
    string | null
  >(null);
  const [bookingCode, setBookingCode] = React.useState('LP-2406-031');

  const pricing = calculateBookingPricing(
    kavlingId,
    packageId,
    addOnIds,
    checkInDate,
    checkOutDate
  );

  const currentDraft: PublicDraftOrder = {
    bookingCode,
    guestName: guestName.trim() || 'Alya Rahmawati',
    guestPhone: guestPhone.trim() || '0812-1144-4821',
    guestCount,
    kavlingId,
    packageId,
    addOnIds,
    checkInDate,
    checkOutDate,
    subtotal: pricing.subtotal,
    uniqueCode: pricing.uniqueCode,
    totalAmount: pricing.totalAmount,
    dpAmount: pricing.dpAmount,
    payNowAmount: pricing.payNowAmount,
    remainingAmount: pricing.remainingAmount,
    notes: notes.trim(),
  };

  const toggleAddOn = (id: string) => {
    setAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentState('waiting_payment');
    setPublicScreen('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitProof = () => {
    const file = uploadedProofName || 'bukti-transfer-alya.jpg';
    setUploadedProofName(file);
    setPaymentState('waiting_verification');
    onSyncPublicBooking(currentDraft, 'waiting_verification', file);
    onNotifyToast(
      `Bukti pembayaran ${file} dikirim. Menunggu verifikasi admin.`
    );
  };

  const handleSimulateVerify = () => {
    setPaymentState('paid');
    onSyncPublicBooking(currentDraft, 'paid', uploadedProofName);
    onNotifyToast(
      `Pembayaran ${currentDraft.bookingCode} terverifikasi. E-tiket siap digunakan.`
    );
  };

  const handleRenewQr = () => {
    setBookingCode('LP-2406-034');
    setPaymentState('waiting_payment');
    onNotifyToast('Kode QRIS baru dibuat.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FD] text-[#0F1E3D]">
      {/* Header Publik 64px */}
      <header className="sticky top-0 z-30 h-[64px] bg-white border-b border-[#DCE7F5] px-4 sm:px-8 flex items-center justify-between gap-4 no-print">
        {/* Kiri: Brand Lembayung Pinus (ikon pohon hijau solid) */}
        <button
          type="button"
          onClick={() => setPublicScreen('booking')}
          className="flex items-center gap-2.5 text-left min-w-0"
        >
          <span className="w-9 h-9 rounded-lg bg-[#059669] text-white flex items-center justify-center shrink-0">
            <TreePine className="w-5 h-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#0B1F4B] truncate">
              Lembayung Pinus
            </div>
            <div className="text-[11px] text-[#647DA6] truncate">
              Cikole, Lembang
            </div>
          </div>
        </button>

        {/* Tengah: Nav (disembunyikan di mobile < 768px) */}
        <nav className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPublicScreen('booking')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              publicScreen === 'booking' || publicScreen === 'payment'
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                : 'text-[#344B73] hover:text-[#1D4ED8]'
            }`}
          >
            Camping
          </button>
          <button
            type="button"
            onClick={() => setPublicScreen('eticket')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              publicScreen === 'eticket'
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                : 'text-[#344B73] hover:text-[#1D4ED8]'
            }`}
          >
            E-tiket
          </button>
          <button
            type="button"
            onClick={() =>
              onNotifyToast('Unit Hiking Cikole akan segera dibuka.')
            }
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#647DA6] hover:text-[#0B1F4B]"
          >
            Hiking (Segera)
          </button>
        </nav>

        {/* Kanan: Powered by VOSS + Bantuan + Admin (prototipe) */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden lg:inline-block text-[11px] font-medium text-[#647DA6] mr-1">
            Powered by <strong className="text-[#0B1F4B]">VOSS</strong>
          </span>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
          >
            <HelpCircle className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Bantuan</span>
          </button>
          <button
            type="button"
            onClick={onBackToAdmin}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE]"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Admin (prototipe)</span>
          </button>
        </div>
      </header>

      {/* Baris info tipis */}
      <div className="bg-[#EFF6FF] border-b border-[#DCE7F5] px-4 py-2 text-center text-xs text-[#1D4ED8] font-medium no-print">
        Pembayaran tercatat aman. Bayar hanya ke QRIS resmi di halaman VOSS.
      </div>

      {/* Konten Utama */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {publicScreen === 'payment' ? (
          <PublicPaymentView
            draft={currentDraft}
            paymentState={paymentState}
            uploadedProofName={uploadedProofName}
            onChangeProofFile={setUploadedProofName}
            onBackToBooking={() => setPublicScreen('booking')}
            onSubmitProof={handleSubmitProof}
            onSimulateVerify={handleSimulateVerify}
            onSimulateExpire={() => setPaymentState('expired')}
            onRenewQr={handleRenewQr}
            onOpenTicket={() => setPublicScreen('eticket')}
            onNotifyToast={onNotifyToast}
          />
        ) : publicScreen === 'eticket' ? (
          <PublicTicketView
            draft={currentDraft}
            onBackToPayment={() => setPublicScreen('payment')}
          />
        ) : (
          <>
            {/* Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 items-center">
              <div className="space-y-4">
                <span className="inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                  Camping · Cikole, Lembang
                </span>
                <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] leading-[1.15]">
                  Camping nyaman, booking{' '}
                  <span className="text-[#1D4ED8]">tanpa antre.</span>
                </h1>
                <p className="text-sm text-[#344B73] leading-relaxed max-w-xl">
                  Pilih tanggal, kavling, dan paket tenda dalam satu alur. Harga
                  langsung terlihat, pembayaran QRIS, lalu tunjukkan e-tiket
                  saat datang.
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold text-[#0B1F4B]">
                  <span className="inline-flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-[#1D4ED8]" strokeWidth={1.8} />
                    <span>QRIS resmi</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck
                      className="w-4 h-4 text-[#1D4ED8]"
                      strokeWidth={1.8}
                    />
                    <span>Konfirmasi cepat</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#1D4ED8]"
                      strokeWidth={1.8}
                    />
                    <span>Check-in Scan QR</span>
                  </span>
                </div>
              </div>

              {/* Panel Ilustrasi SVG Flat (Tanpa glass/blur) */}
              <div className="relative rounded-2xl border border-[#DCE7F5] bg-white p-2 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
                <FlatCampingSvg />

                <div className="absolute top-4 left-4 bg-white border border-[#DCE7F5] rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1F4B]">
                  <Star
                    className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]"
                    strokeWidth={1.8}
                  />
                  <span className="font-mono-tabular">4.9</span>
                  <span className="font-normal text-[#647DA6]">
                    · 320+ ulasan
                  </span>
                </div>

                <div className="mt-2 px-3 py-2 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#0B1F4B]">
                      {pricing.kav.name} · {pricing.kav.lahan}
                    </div>
                    <div className="text-[11px] text-[#647DA6]">
                      {pricing.kav.spot} · Kapasitas {pricing.kav.capacity} orang
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-md px-2 py-1 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                    Tersisa {pricing.kav.remainingSlots}
                  </span>
                </div>
              </div>
            </section>

            {/* Stepper */}
            <PublicStepper currentStep={1} />

            {/* Konten Utama: Grid 2 Kolom (1fr + 360px) */}
            <form
              onSubmit={handleProceedToPayment}
              className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5 items-start pb-16 lg:pb-0"
            >
              {/* Kolom Kiri */}
              <div className="space-y-5">
                {/* 1. Kapan mau camping? */}
                <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
                      <CalendarDays className="w-4 h-4" strokeWidth={1.8} />
                    </span>
                    <h2 className="text-base font-bold text-[#0B1F4B]">
                      Kapan mau camping?
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
                        Check-in
                      </label>
                      <input
                        type="date"
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                        className="h-11 w-full rounded-[10px] border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
                        Check-out
                      </label>
                      <input
                        type="date"
                        value={checkOutDate}
                        min={checkInDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                        className="h-11 w-full rounded-[10px] border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
                        Jumlah tamu
                      </label>
                      <div className="relative">
                        <Users
                          className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
                          strokeWidth={1.8}
                        />
                        <select
                          value={guestCount}
                          onChange={(e) =>
                            setGuestCount(Number(e.target.value))
                          }
                          className="h-11 w-full rounded-[10px] border border-[#DCE7F5] bg-white pl-9 pr-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                        >
                          {[1, 2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                              {n} orang
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Data Kontak Tamu */}
                  <div className="pt-3 border-t border-[#EEF4FC] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
                        Nama pemesan
                      </label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Nama lengkap"
                        className="h-11 w-full rounded-[10px] border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
                        Nomor WhatsApp
                      </label>
                      <input
                        type="text"
                        required
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="0812-xxxx-xxxx"
                        className="h-11 w-full rounded-[10px] border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                  </div>
                </section>

                {/* 2. Pilih kavling (2x2 Grid) */}
                <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3.5">
                  <h2 className="text-base font-bold text-[#0B1F4B]">
                    Pilih kavling
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {KAVLING_OPTIONS.map((k) => {
                      const isFull = k.remainingSlots === 0;
                      const isSelected = kavlingId === k.id;
                      return (
                        <button
                          key={k.id}
                          type="button"
                          disabled={isFull}
                          onClick={() => setKavlingId(k.id)}
                          className={`text-left p-4 rounded-2xl transition-colors ${
                            isFull
                              ? 'bg-[#F4F8FD] border border-[#DCE7F5] opacity-65 cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#F8FBFF] border-[1.5px] border-[#1D4ED8]'
                              : 'bg-white border border-[#E0E9F6] hover:border-[#93B8F3]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-[#0B1F4B]">
                                {k.name}
                              </div>
                              <div className="text-xs text-[#647DA6] mt-0.5">
                                {k.lahan} · {k.spot} · kapasitas {k.capacity}
                              </div>
                            </div>

                            {isFull ? (
                              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]">
                                Penuh
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                                Sisa {k.remainingSlots}
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {k.features.map((feat) => (
                              <span
                                key={feat}
                                className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] bg-[#F4F8FD] text-[#344B73] border border-[#DCE7F5]"
                              >
                                {feat}
                              </span>
                            ))}
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-[#EEF4FC] font-mono-tabular text-xs font-bold text-[#1D4ED8]">
                            {formatRupiahNoSpace(k.pricePerNight)}/malam
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Pilih paket (3 radio card) */}
                <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
                  <h2 className="text-base font-bold text-[#0B1F4B]">
                    Pilih paket
                  </h2>

                  <div className="space-y-2.5">
                    {PACKAGES_CATALOG.map((p) => {
                      const selected = packageId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPackageId(p.id)}
                          className={`w-full text-left p-4 rounded-2xl transition-colors flex items-start justify-between gap-3 ${
                            selected
                              ? 'bg-[#F8FBFF] border-[1.5px] border-[#1D4ED8]'
                              : 'bg-white border border-[#E0E9F6] hover:border-[#93B8F3]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                selected
                                  ? 'border-[#1D4ED8] bg-[#1D4ED8]'
                                  : 'border-[#B9D0F2] bg-white'
                              }`}
                            >
                              {selected && (
                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                              )}
                            </span>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-[#0B1F4B]">
                                  {p.name}
                                </span>
                                {p.badge && (
                                  <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                                    {p.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#647DA6] mt-1">
                                {p.description}
                              </p>
                            </div>
                          </div>

                          <div className="font-mono-tabular text-xs font-bold text-[#0B1F4B] whitespace-nowrap shrink-0">
                            {p.pricePerNight === 0
                              ? 'Gratis'
                              : `${formatRupiahNoSpace(p.pricePerNight)}/malam`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 4. Tambahan (2 checkbox card) */}
                <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
                  <h2 className="text-base font-bold text-[#0B1F4B]">
                    Tambahan
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ADDON_OPTIONS.map((a) => {
                      const checked = addOnIds.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => toggleAddOn(a.id)}
                          className={`text-left p-4 rounded-2xl transition-colors flex items-start gap-3 ${
                            checked
                              ? 'bg-[#F8FBFF] border-[1.5px] border-[#1D4ED8]'
                              : 'bg-white border border-[#E0E9F6] hover:border-[#93B8F3]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                : 'bg-white border-[#B9D0F2]'
                            }`}
                          >
                            {checked && (
                              <Check className="w-3 h-3" strokeWidth={2.2} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-sm font-bold text-[#0B1F4B]">
                                {a.label}
                              </span>
                            </div>
                            <div className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] mt-0.5">
                              {formatRupiahNoSpace(a.price)}/{a.unit}
                            </div>
                            <p className="text-xs text-[#647DA6] mt-1">
                              {a.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-[#344B73] mb-1.5">
                      Catatan untuk petugas (opsional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: Minta kavling yang dekat dengan toilet."
                      className="h-11 w-full rounded-[10px] border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </section>
              </div>

              {/* Kolom Kanan: Ringkasan Biaya Sticky */}
              <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4 lg:sticky lg:top-[84px]">
                <div>
                  <h2 className="text-base font-bold text-[#0B1F4B]">
                    Ringkasan biaya
                  </h2>
                  <p className="text-xs text-[#647DA6] mt-0.5">
                    {pricing.kav.name} · {pricing.nights} malam
                  </p>
                </div>

                <div className="space-y-2 text-[13px] pt-3 border-t border-[#EEF4FC]">
                  <div className="flex justify-between">
                    <span className="text-[#344B73]">
                      {pricing.kav.name} · {pricing.nights} malam
                    </span>
                    <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                      {formatRupiahNoSpace(pricing.kavlingTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#344B73]">{pricing.pkg.name}</span>
                    <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                      {pricing.packageTotal === 0
                        ? 'Gratis'
                        : formatRupiahNoSpace(pricing.packageTotal)}
                    </span>
                  </div>
                  {pricing.addOnItems.map((a) => (
                    <div key={a.id} className="flex justify-between">
                      <span className="text-[#344B73]">{a.label}</span>
                      <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                        {formatRupiahNoSpace(a.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 text-[13px] pt-3 border-t border-[#EEF4FC]">
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Subtotal</span>
                    <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                      {formatRupiahNoSpace(pricing.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Kode unik</span>
                    <span className="font-mono-tabular text-[#0B1F4B]">
                      Rp{pricing.uniqueCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Total</span>
                    <span className="font-mono-tabular font-bold text-[#0B1F4B]">
                      {formatRupiahNoSpace(pricing.totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">DP 50%</span>
                    <span className="font-mono-tabular text-[#0B1F4B]">
                      {formatRupiahNoSpace(pricing.dpAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#EEF4FC] font-bold text-[#1D4ED8] text-sm">
                    <span>Bayar sekarang</span>
                    <span className="font-mono-tabular">
                      {formatRupiahNoSpace(pricing.payNowAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-[#647DA6]">
                    <span>Sisa pelunasan</span>
                    <span className="font-mono-tabular">
                      {formatRupiahNoSpace(pricing.remainingAmount)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-10 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                >
                  <span>Lanjut ke pembayaran</span>
                </button>

                <p className="text-[11px] text-[#647DA6] text-center">
                  Harga akhir dikunci di halaman pembayaran.
                </p>
              </aside>
            </form>

            {/* Mobile Sticky Bottom Bar */}
            <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#DCE7F5] px-4 py-3 flex items-center justify-between gap-3 lg:hidden no-print">
              <div>
                <div className="text-[11px] text-[#647DA6]">Bayar sekarang</div>
                <div className="text-sm font-bold font-mono-tabular text-[#1D4ED8]">
                  {formatRupiahNoSpace(pricing.payNowAmount)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPaymentState('waiting_payment');
                  setPublicScreen('payment');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="h-10 px-5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                Lanjut
              </button>
            </div>
          </>
        )}
      </main>

      {/* Footer Publik 3 Kolom */}
      <footer className="border-t border-[#DCE7F5] bg-white px-4 sm:px-8 py-8 mt-8 no-print">
        <div className="max-w-[1160px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[#344B73]">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-[#0B1F4B]">
              <span className="w-7 h-7 rounded-md bg-[#059669] text-white flex items-center justify-center">
                <TreePine className="w-4 h-4" strokeWidth={1.8} />
              </span>
              <span>Lembayung Pinus</span>
            </div>
            <p className="text-[#647DA6] leading-relaxed">
              Area camping keluarga dan komunitas di kawasan hutan pinus Cikole,
              Lembang.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="font-bold text-[#0B1F4B]">Bantuan</div>
            <div>WhatsApp admin: 0812-8800-1400</div>
            <div>Jam operasional: 07.00 – 21.00 WIB</div>
            <div>Check-in 14.00 · Check-out 12.00</div>
            <div>Kebijakan refund: H-7 100% DP, H-4 50%</div>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-[#0B1F4B]">Prototipe VOSS</div>
            <p className="text-[#647DA6]">
              Seluruh data dan simulasi QRIS pada halaman ini bersifat dummy.
            </p>
            <button
              type="button"
              onClick={onBackToAdmin}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Buka panel Admin (prototipe)</span>
            </button>
          </div>
        </div>

        <div className="max-w-[1160px] mx-auto mt-6 pt-4 border-t border-[#EEF4FC] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#647DA6]">
          <span>© 2026 Lembayung Pinus · Prototipe VOSS</span>
          <span>Virtual One-Stop System</span>
        </div>
      </footer>

      {/* Modal Bantuan */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-[20px] w-full max-w-sm p-5 shadow-[0_8px_24px_rgba(12,34,88,0.16)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Bantuan Pemesanan
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div className="space-y-2 text-xs text-[#344B73]">
              <p>
                <strong>Pos Cikole:</strong> 0812-8800-1400 (07.00 – 21.00 WIB)
              </p>
              <p>
                <strong>Check-in / out:</strong> 14.00 WIB / 12.00 WIB
              </p>
              <p>
                <strong>Pembayaran:</strong> Hanya melalui QRIS resmi di halaman
                VOSS dengan nominal termasuk kode unik.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="w-full h-10 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
