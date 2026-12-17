import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileImage,
  LogIn,
  LogOut,
  Search,
  Send,
  Ticket,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  ADDON_OPTIONS,
  calcNights,
  formatRupiahNoSpace,
  formatShortIdDate,
  getRemainingAmount,
  KAVLING_OPTIONS,
  PACKAGES_CATALOG,
} from '../data/reservations';
import {
  BookingFlowChannelConfig,
  EquipmentItem,
  FacilityItem,
  KavlingOption,
  PackageOption,
  Reservation,
} from '../types/reservation';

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

/* 3. MODAL RESERVASI BARU (Front Office — mengikuti Alur Booking Admin) */
interface NewReservationModalProps {
  flowConfig: BookingFlowChannelConfig;
  reservations: Reservation[];
  kavlings: KavlingOption[];
  packages: PackageOption[];
  facilities: FacilityItem[];
  equipment: EquipmentItem[];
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
    totalAmount: number;
    addOn?: string;
    paymentMethod?: string;
    ktpNumber?: string;
    notes: string;
  }) => void;
}

export const NewReservationModal: React.FC<NewReservationModalProps> = ({
  flowConfig,
  reservations,
  kavlings,
  packages,
  facilities,
  equipment,
  onClose,
  onSubmit,
}) => {
  const activeSteps = React.useMemo(
    () => flowConfig.steps.filter((s) => s.active),
    [flowConfig.steps]
  );

  const [stepIdx, setStepIdx] = React.useState(0);
  const currentStep = activeSteps[stepIdx] || activeSteps[0];

  // Pelanggan lookup
  const [customerSearch, setCustomerSearch] = React.useState('');
  const [selectedCustomerPhone, setSelectedCustomerPhone] = React.useState<
    string | null
  >(null);

  // Data tamu
  const [guestName, setGuestName] = React.useState('');
  const [guestPhone, setGuestPhone] = React.useState('');
  const [ktpNumber, setKtpNumber] = React.useState('');

  // Produk & jadwal
  const activeKavlings = React.useMemo(
    () => kavlings.filter((k) => k.active !== false),
    [kavlings]
  );
  const [kavlingId, setKavlingId] = React.useState(
    (activeKavlings[0] || KAVLING_OPTIONS[0]).id
  );
  const selectedKav =
    activeKavlings.find((k) => k.id === kavlingId) ||
    activeKavlings[0] ||
    KAVLING_OPTIONS[0];

  const availablePackages = React.useMemo(() => {
    const filtered = packages.filter(
      (p) =>
        !p.allowedSpots ||
        p.allowedSpots.length === 0 ||
        !selectedKav ||
        p.allowedSpots.includes(selectedKav.spot)
    );
    return filtered.length > 0 ? filtered : packages;
  }, [packages, selectedKav]);

  const [packageName, setPackageName] = React.useState(
    (availablePackages[0] || PACKAGES_CATALOG[0]).name
  );

  React.useEffect(() => {
    if (
      availablePackages.length > 0 &&
      !availablePackages.some((p) => p.name === packageName)
    ) {
      setPackageName(availablePackages[0].name);
    }
  }, [availablePackages, packageName]);

  const selectedPkg =
    availablePackages.find((p) => p.name === packageName) ||
    availablePackages[0] ||
    PACKAGES_CATALOG[0];

  const [checkInDate, setCheckInDate] = React.useState('2026-06-16');
  const [checkOutDate, setCheckOutDate] = React.useState('2026-06-18');
  const [guestCount, setGuestCount] = React.useState(4);

  // Add-on
  const [selectedAddOnIds, setSelectedAddOnIds] = React.useState<string[]>([]);

  // Kebutuhan operasional (fulfillment)
  const [etaTime, setEtaTime] = React.useState('14:00 WIB');
  const [allergyNote, setAllergyNote] = React.useState('');
  const [notes, setNotes] = React.useState('');

  // Pembayaran
  const hasPaymentStep = activeSteps.some((s) => s.key === 'payment');
  const hasAddOnsStep = activeSteps.some((s) => s.key === 'addons');
  const hasFulfillmentStep = activeSteps.some((s) => s.key === 'fulfillment');

  const [paymentOption, setPaymentOption] = React.useState<
    'kasir_dp' | 'kasir_lunas' | 'qris' | 'later'
  >('kasir_dp');
  const [customPaidAmount, setCustomPaidAmount] = React.useState<number | null>(
    null
  );
  const [formError, setFormError] = React.useState<string | null>(null);

  // Daftar pelanggan unik dari riwayat reservasi
  const customerDirectory = React.useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; count: number; lastKavling: string }
    >();
    reservations.forEach((r) => {
      const existing = map.get(r.guestPhone);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(r.guestPhone, {
          name: r.guestName,
          phone: r.guestPhone,
          count: 1,
          lastKavling: r.kavling,
        });
      }
    });
    return Array.from(map.values());
  }, [reservations]);

  const filteredCustomers = React.useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customerDirectory.slice(0, 5);
    return customerDirectory
      .filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q))
      .slice(0, 6);
  }, [customerDirectory, customerSearch]);

  // Daftar add-on gabungan (alat sewa aktif + fasilitas berbayar aktif)
  const addOnCatalog = React.useMemo(() => {
    const eqList = equipment
      .filter((eq) => eq.status === 'Aktif' && eq.isOptionalPublic !== false)
      .map((eq) => ({
        id: eq.addonId || eq.id,
        label: eq.name,
        price: eq.weekdayPrice ?? 75000,
        unit: eq.unitLabel || ('malam' as const),
        description: eq.description || eq.type,
      }));
    const facList = facilities
      .filter((f) => f.status === 'Aktif' && f.isRentable)
      .map((f) => ({
        id: `fac-${f.id}`,
        label: f.name,
        price: f.weekdayPrice ?? 0,
        unit: f.unitLabel || ('malam' as const),
        description: f.description || f.category,
      }));
    const combined = [...eqList, ...facList];
    return combined.length > 0 ? combined : ADDON_OPTIONS;
  }, [equipment, facilities]);

  const nights = calcNights(checkInDate, checkOutDate);
  const addOnTotal = React.useMemo(() => {
    if (!hasAddOnsStep) return 0;
    return selectedAddOnIds.reduce((sum, id) => {
      const item = addOnCatalog.find((a) => a.id === id);
      if (!item) return sum;
      return sum + (item.unit === 'malam' ? item.price * nights : item.price);
    }, 0);
  }, [hasAddOnsStep, selectedAddOnIds, addOnCatalog, nights]);

  const totalAmount = Math.max(
    250000,
    (selectedKav.pricePerNight + selectedPkg.pricePerNight) * nights + addOnTotal
  );

  const computedPaidAmount = React.useMemo(() => {
    if (!hasPaymentStep) return 0;
    if (customPaidAmount !== null) {
      return Math.max(0, Math.min(customPaidAmount, totalAmount));
    }
    if (paymentOption === 'kasir_lunas') return totalAmount;
    if (paymentOption === 'kasir_dp' || paymentOption === 'qris') {
      return Math.round(totalAmount * 0.5);
    }
    return 0;
  }, [hasPaymentStep, customPaidAmount, paymentOption, totalAmount]);

  const paymentMethodLabel =
    !hasPaymentStep || computedPaidAmount === 0
      ? undefined
      : paymentOption === 'qris'
      ? 'QRIS Front Office'
      : 'Kasir Front Office';

  const selectedAddOnLabels = selectedAddOnIds
    .map((id) => addOnCatalog.find((a) => a.id === id)?.label)
    .filter(Boolean)
    .join(', ');

  const validateStep = (key: string): string | null => {
    if (key === 'schedule') {
      if (checkOutDate <= checkInDate) {
        return 'Tanggal check-out harus setelah tanggal check-in.';
      }
      if (guestCount > selectedKav.capacity) {
        return `Jumlah tamu (${guestCount}) melebihi kapasitas ${selectedKav.name} (maks. ${selectedKav.capacity} orang).`;
      }
    }
    if (key === 'guests') {
      if (!guestName.trim()) {
        return 'Nama lengkap tamu wajib diisi.';
      }
      if (!guestPhone.trim()) {
        return 'Nomor WhatsApp tamu wajib diisi.';
      }
      const guestStep = activeSteps.find((s) => s.key === 'guests');
      if (guestStep?.ktpRequired && !ktpNumber.trim()) {
        return 'Nomor KTP tamu wajib diisi sesuai pengaturan Alur Booking.';
      }
    }
    return null;
  };

  const handleNext = () => {
    if (!currentStep) return;
    const err = validateStep(currentStep.key);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    if (stepIdx < activeSteps.length - 1) {
      setStepIdx((i) => i + 1);
    }
  };

  const handleBack = () => {
    setFormError(null);
    if (stepIdx > 0) {
      setStepIdx((i) => i - 1);
    }
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (let i = 0; i < activeSteps.length; i += 1) {
      const err = validateStep(activeSteps[i].key);
      if (err) {
        setStepIdx(i);
        setFormError(err);
        return;
      }
    }
    const combinedNotesParts: string[] = [];
    if (hasFulfillmentStep) {
      if (etaTime.trim()) combinedNotesParts.push(`ETA ${etaTime.trim()}`);
      if (allergyNote.trim()) {
        combinedNotesParts.push(`Alergi/Preferensi: ${allergyNote.trim()}`);
      }
    }
    if (notes.trim()) combinedNotesParts.push(notes.trim());

    setFormError(null);
    onSubmit({
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestCount,
      kavlingId,
      packageName,
      checkInDate,
      checkOutDate,
      paidAmount: computedPaidAmount,
      totalAmount,
      addOn: selectedAddOnLabels || undefined,
      paymentMethod: paymentMethodLabel,
      ktpNumber: ktpNumber.trim() || undefined,
      notes: combinedNotesParts.join(' · '),
    });
  };

  const isLastStep = stepIdx === activeSteps.length - 1;
  const stepTitle =
    currentStep?.label?.trim() ||
    currentStep?.previewLabel ||
    currentStep?.title ||
    'Reservasi';

  return (
    <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-2xl shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Buat reservasi baru
              </h2>
              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-mono-tabular font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                {flowConfig.templateCode} · v{flowConfig.version}
              </span>
            </div>
            <p className="text-xs text-[#647DA6] mt-0.5">
              Langkah mengikuti pengaturan Alur Booking Admin / Front Office ({activeSteps.length} langkah aktif).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Stepper Dinamis sesuai Alur Booking */}
        <div className="px-5 py-3 bg-[#F4F8FD] border-b border-[#E0E9F6] overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5 min-w-max">
            {activeSteps.map((s, idx) => {
              const isCurrent = idx === stepIdx;
              const isDone = idx < stepIdx;
              const label = s.label?.trim() || s.previewLabel || s.title;
              return (
                <React.Fragment key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (idx <= stepIdx) {
                        setFormError(null);
                        setStepIdx(idx);
                      }
                    }}
                    disabled={idx > stepIdx}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : isDone
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#C7DDFC] hover:bg-[#DBEAFE]'
                        : 'bg-white text-[#647DA6] border-[#DCE7F5] opacity-75 cursor-default'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full text-[10px] font-mono-tabular font-bold flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-white/20 text-white'
                          : isDone
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-[#F4F8FD] text-[#647DA6]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span className="whitespace-nowrap">{label}</span>
                  </button>
                  {idx < activeSteps.length - 1 && (
                    <span className="text-[#8FA5C6] text-xs">→</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Konten Langkah Aktif */}
        <form
          onSubmit={handleFinalSubmit}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EEF4FC]">
            <div>
              <div className="text-[11px] font-mono-tabular text-[#647DA6]">
                Langkah {stepIdx + 1} dari {activeSteps.length} ·{' '}
                {currentStep?.key}
              </div>
              <h3 className="text-sm font-bold text-[#0B1F4B] mt-0.5">
                {stepTitle}
              </h3>
            </div>
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                currentStep?.required
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#C7DDFC]'
                  : 'bg-[#F4F8FE] text-[#475569] border-[#DCE7F5]'
              }`}
            >
              {currentStep?.required ? 'Wajib' : 'Opsional'}
            </span>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C]">
              {formError}
            </div>
          )}

          {/* STEP: customer_lookup */}
          {currentStep?.key === 'customer_lookup' && (
            <div className="space-y-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.8}
                />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Cari nama atau nomor HP pelanggan lama..."
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white pl-9 pr-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                {filteredCustomers.map((c) => {
                  const isPicked = selectedCustomerPhone === c.phone;
                  return (
                    <button
                      key={c.phone}
                      type="button"
                      onClick={() => {
                        setSelectedCustomerPhone(c.phone);
                        setGuestName(c.name);
                        setGuestPhone(c.phone);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                        isPicked
                          ? 'bg-[#EFF6FF] border-[#1D4ED8]'
                          : 'bg-white border-[#E0E9F6] hover:border-[#C7DDFC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0B1F4B]">
                          {c.name}
                        </div>
                        <div className="text-[11px] font-mono-tabular text-[#647DA6]">
                          {c.phone} · Terakhir di {c.lastKavling}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          isPicked
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-[#F4F8FD] text-[#344B73]'
                        }`}
                      >
                        <UserCheck className="w-3 h-3" strokeWidth={1.8} />
                        <span>{isPicked ? 'Dipilih' : `${c.count}x booking`}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-[#647DA6]">
                <span>Tamu walk-in baru? Lewati dan isi di langkah Data tamu.</span>
                {selectedCustomerPhone && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCustomerPhone(null);
                      setGuestName('');
                      setGuestPhone('');
                    }}
                    className="text-[#1D4ED8] font-semibold hover:underline shrink-0"
                  >
                    Reset pilihan
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP: product_select */}
          {currentStep?.key === 'product_select' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  Pilih kavling
                </label>
                <select
                  value={kavlingId}
                  onChange={(e) => setKavlingId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                >
                  {activeKavlings.map((k) => (
                    <option
                      key={k.id}
                      value={k.id}
                      disabled={k.remainingSlots === 0}
                    >
                      {k.name} · {k.lahan} ({k.spot}) — {formatRupiahNoSpace(k.pricePerNight)}/malam
                      {k.remainingSlots === 0 ? ' — Penuh' : ''}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#647DA6] mt-1">
                  Kapasitas maks. {selectedKav.capacity} orang · Tersisa{' '}
                  {selectedKav.remainingSlots} slot.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  Pilih paket menginap
                </label>
                <div className="space-y-2">
                  {availablePackages.map((p) => {
                    const active = p.name === packageName;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPackageName(p.name)}
                        className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-[#EFF6FF] border-[#1D4ED8]'
                            : 'bg-white border-[#E0E9F6] hover:border-[#C7DDFC]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0B1F4B]">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-[#647DA6] mt-0.5 truncate">
                            {p.description}
                          </div>
                        </div>
                        <div className="text-xs font-mono-tabular font-bold text-[#1D4ED8] shrink-0">
                          +{formatRupiahNoSpace(p.pricePerNight)}/malam
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP: schedule */}
          {currentStep?.key === 'schedule' && (
            <div className="space-y-3.5">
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
                    onChange={(e) =>
                      setGuestCount(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] flex items-center justify-between text-xs">
                <span className="text-[#344B73]">
                  Durasi menginap di{' '}
                  <strong className="text-[#0B1F4B]">{selectedKav.name}</strong>
                </span>
                <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                  {nights} malam · Maks. {selectedKav.capacity} tamu
                </span>
              </div>
            </div>
          )}

          {/* STEP: addons */}
          {currentStep?.key === 'addons' && (
            <div className="space-y-2.5">
              <p className="text-xs text-[#647DA6]">
                Pilih perlengkapan atau fasilitas tambahan (opsional).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {addOnCatalog.map((item) => {
                  const checked = selectedAddOnIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-colors ${
                        checked
                          ? 'bg-[#EFF6FF] border-[#1D4ED8]'
                          : 'bg-white border-[#E0E9F6] hover:border-[#C7DDFC]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedAddOnIds((prev) =>
                            prev.includes(item.id)
                              ? prev.filter((x) => x !== item.id)
                              : [...prev, item.id]
                          )
                        }
                        className="mt-0.5 rounded border-[#DCE7F5] text-[#1D4ED8]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#0B1F4B]">
                          {item.label}
                        </div>
                        <div className="text-[11px] font-mono-tabular text-[#1D4ED8] mt-0.5">
                          +{formatRupiahNoSpace(item.price)}/{item.unit}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP: guests */}
          {currentStep?.key === 'guests' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                    Nama lengkap tamu *
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Nama lengkap tamu"
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="text"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Nomor KTP / Identitas{' '}
                    {currentStep.ktpRequired ? '(Wajib)' : '(Opsional)'}
                  </label>
                  {currentStep.ktpRequired && (
                    <span className="text-[11px] font-semibold text-[#1D4ED8]">
                      Diwajibkan di Alur Booking
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={ktpNumber}
                  onChange={(e) => setKtpNumber(e.target.value)}
                  placeholder="3201xxxxxxxxxxxx (16 digit NIK)"
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP: fulfillment */}
          {currentStep?.key === 'fulfillment' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                    Perkiraan jam datang (ETA)
                  </label>
                  <select
                    value={etaTime}
                    onChange={(e) => setEtaTime(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="13:00 WIB">13:00 WIB (Early check-in)</option>
                    <option value="14:00 WIB">14:00 WIB (Standar)</option>
                    <option value="16:00 WIB">16:00 WIB</option>
                    <option value="18:00 WIB">18:00 WIB (Malam)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                    Alergi / preferensi tamu
                  </label>
                  <input
                    type="text"
                    value={allergyNote}
                    onChange={(e) => setAllergyNote(e.target.value)}
                    placeholder="Contoh: Tidak makan kacang, butuh ekstra bantal"
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  Catatan operasional
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Permintaan lokasi dekat toilet atau colokan..."
                  className="w-full rounded-lg border border-[#DCE7F5] bg-white p-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP: payment */}
          {currentStep?.key === 'payment' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    id: 'kasir_dp' as const,
                    title: 'Kasir · DP 50%',
                    sub: formatRupiahNoSpace(Math.round(totalAmount * 0.5)),
                  },
                  {
                    id: 'kasir_lunas' as const,
                    title: 'Kasir · Lunas',
                    sub: formatRupiahNoSpace(totalAmount),
                  },
                  {
                    id: 'qris' as const,
                    title: 'QRIS · DP 50%',
                    sub: formatRupiahNoSpace(Math.round(totalAmount * 0.5)),
                  },
                  {
                    id: 'later' as const,
                    title: 'Boleh bayar nanti',
                    sub: 'Status Belum bayar',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPaymentOption(opt.id);
                      setCustomPaidAmount(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      paymentOption === opt.id
                        ? 'bg-[#EFF6FF] border-[#1D4ED8]'
                        : 'bg-white border-[#E0E9F6] hover:border-[#C7DDFC]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#0B1F4B]">
                      {opt.title}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-[#647DA6] mt-0.5">
                      {opt.sub}
                    </div>
                  </button>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-[#647DA6]">
                    Total tagihan ({nights} malam)
                  </div>
                  <div className="text-base font-bold font-mono-tabular text-[#1D4ED8]">
                    {formatRupiahNoSpace(totalAmount)}
                  </div>
                </div>
                <div className="w-44">
                  <label className="block text-[11px] font-semibold text-[#344B73] mb-1">
                    Nominal masuk awal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={totalAmount}
                    step={50000}
                    value={computedPaidAmount}
                    onChange={(e) =>
                      setCustomPaidAmount(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-sm font-mono-tabular text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP: review */}
          {currentStep?.key === 'review' && (
            <div className="bg-[#F4F8FD] border border-[#E0E9F6] rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-[#647DA6]">Tamu</span>
                <span className="font-bold text-[#0B1F4B] text-right">
                  {guestName || 'Belum diisi'} · {guestPhone || '—'} ({guestCount} orang)
                </span>
              </div>
              {ktpNumber && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#647DA6]">No. KTP</span>
                  <span className="font-mono-tabular text-[#0B1F4B]">
                    {ktpNumber}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <span className="text-[#647DA6]">Unit &amp; Paket</span>
                <span className="font-semibold text-[#1D4ED8] text-right">
                  {selectedKav.name} · {selectedPkg.name}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#647DA6]">Tanggal</span>
                <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                  {formatShortIdDate(checkInDate)} →{' '}
                  {formatShortIdDate(checkOutDate, true)} ({nights} malam)
                </span>
              </div>
              {selectedAddOnLabels && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#647DA6]">Add-on</span>
                  <span className="text-[#344B73] text-right">
                    {selectedAddOnLabels}
                  </span>
                </div>
              )}
              {hasFulfillmentStep && (etaTime || allergyNote || notes) && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#647DA6]">Operasional</span>
                  <span className="text-[#344B73] text-right">
                    {[etaTime, allergyNote, notes].filter(Boolean).join(' · ')}
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-[#DCE7F5] flex justify-between gap-3">
                <span className="font-semibold text-[#0B1F4B]">
                  Total &amp; Pembayaran Awal
                </span>
                <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                  {formatRupiahNoSpace(totalAmount)} (Bayar:{' '}
                  {formatRupiahNoSpace(computedPaidAmount)})
                </span>
              </div>
            </div>
          )}

          {/* STEP: confirmation */}
          {currentStep?.key === 'confirmation' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 text-[#047857] shrink-0 mt-0.5"
                  strokeWidth={1.8}
                />
                <div className="text-xs text-[#065F46] space-y-1">
                  <div className="font-bold text-sm text-[#047857]">
                    Data reservasi siap disimpan
                  </div>
                  <p>
                    {guestName || 'Tamu'} · {selectedKav.name} ({nights} malam) ·
                    Total{' '}
                    <span className="font-mono-tabular font-bold">
                      {formatRupiahNoSpace(totalAmount)}
                    </span>
                    .
                  </p>
                  <p>
                    Status awal:{' '}
                    <strong className="font-semibold">
                      {computedPaidAmount === 0 ? 'Belum bayar' : 'Terkonfirmasi'}
                    </strong>
                    {paymentMethodLabel ? ` (${paymentMethodLabel})` : ''}.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigasi Langkah */}
          <div className="pt-3 border-t border-[#EEF4FC] flex items-center justify-between gap-2">
            <div>
              {stepIdx > 0 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>Kembali</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
                >
                  Batal
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isLastStep ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                >
                  <span>Lanjut</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Simpan reservasi</span>
                </button>
              )}
            </div>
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
      <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden">
        <div className="px-5 py-4 bg-[#0B235A] text-white flex items-center justify-between">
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
