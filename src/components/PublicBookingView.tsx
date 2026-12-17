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
  calcNights,
  formatRupiahNoSpace,
} from '../data/reservations';
import {
  AppearanceSettingsState,
  EquipmentItem,
  FacilityItem,
  KavlingDateStatusEntry,
  KavlingOption,
  LahanItem,
  NavigationLabelsSettings,
  PackageOption,
  PricingTaxSettings,
  PublicDraftOrder,
  PublicScreen,
  Reservation,
  SpotItem,
} from '../types/reservation';
import {
  buildSvgPhotoDataUrl,
  calcDaySplitTax,
  formatTaxBadge,
  TaxMode,
} from '../utils/photoPresets';
import {
  getBlockedDateInRange,
  PublicProductDetailView,
  PublicProductsView,
  PublicStatusView,
} from './PublicCatalogAndStatusViews';
import {
  PublicPaymentStatus,
  PublicPaymentView,
  PublicStepper,
  PublicTicketView,
} from './PublicCheckoutViews';

interface PublicBookingViewProps {
  reservations: Reservation[];
  kavlings: KavlingOption[];
  packages: PackageOption[];
  lahans?: LahanItem[];
  spots?: SpotItem[];
  facilities?: FacilityItem[];
  equipment?: EquipmentItem[];
  kavlingDateStatuses?: Record<string, KavlingDateStatusEntry>;
  taxSettings?: PricingTaxSettings;
  appearance?: AppearanceSettingsState;
  navLabels?: NavigationLabelsSettings;
  onBackToAdmin: () => void;
  onSyncPublicBooking: (
    draft: PublicDraftOrder,
    state: PublicPaymentStatus,
    proofFile: string | null
  ) => void;
  onNotifyToast: (msg: string) => void;
}

export const PublicBookingView: React.FC<PublicBookingViewProps> = ({
  reservations,
  kavlings,
  packages,
  lahans = [],
  spots = [],
  facilities = [],
  equipment,
  kavlingDateStatuses,
  taxSettings,
  appearance,
  navLabels,
  onBackToAdmin,
  onSyncPublicBooking,
  onNotifyToast,
}) => {
  const [publicScreen, setPublicScreen] =
    React.useState<PublicScreen>('booking');
  const [detailKavlingId, setDetailKavlingId] = React.useState('pinus-01');
  const [helpOpen, setHelpOpen] = React.useState(false);

  // Form states with non-colliding default bookingCode LP-2406-034
  const [checkInDate, setCheckInDate] = React.useState('2026-06-24');
  const [checkOutDate, setCheckOutDate] = React.useState('2026-06-26');
  const [guestCount, setGuestCount] = React.useState(2);
  const [guestName, setGuestName] = React.useState('Rani Saputra');
  const [guestPhone, setGuestPhone] = React.useState('0815-4412-9088');
  const [kavlingId, setKavlingId] = React.useState('pinus-01');
  const [packageId, setPackageId] = React.useState('tenda-lengkap');
  const [useExtraBed, setUseExtraBed] = React.useState(true);
  const [addOnIds, setAddOnIds] = React.useState<string[]>(['extra-bed']);
  const [notes, setNotes] = React.useState(
    'Minta kavling yang dekat dengan toilet.'
  );
  const [formError, setFormError] = React.useState<string | null>(null);

  // Payment & Ticket state
  const [paymentState, setPaymentState] =
    React.useState<PublicPaymentStatus>('waiting_payment');
  const [uploadedProofName, setUploadedProofName] = React.useState<
    string | null
  >(null);
  const [bookingCode, setBookingCode] = React.useState('LP-2406-034');

  const unitLabel = navLabels?.publicLabels.unitSingular || 'Kavling';
  const areaLabel = navLabels?.publicLabels.areaLabel || 'Lahan';
  const spotLabel = navLabels?.publicLabels.spotLabel || 'Spot';
  const paketLabel = navLabels?.publicLabels.paketLabel || 'Paket';
  const fasLabel = navLabels?.publicLabels.fasilitasLabel || 'Fasilitas';

  const visibleKavlings = React.useMemo(
    () => kavlings.filter((k) => k.active !== false),
    [kavlings]
  );

  const selectedKav =
    visibleKavlings.find((k) => k.id === kavlingId) ||
    kavlings.find((k) => k.id === kavlingId) ||
    visibleKavlings[0] ||
    kavlings[0];

  // Filter paket berdasarkan penempatan spot kavling yang dipilih
  const visiblePackages = React.useMemo(
    () =>
      packages.filter(
        (p) =>
          p.showPublic !== false &&
          (!p.allowedSpots ||
            p.allowedSpots.length === 0 ||
            !selectedKav ||
            p.allowedSpots.includes(selectedKav.spot))
      ),
    [packages, selectedKav]
  );

  React.useEffect(() => {
    if (visiblePackages.length > 0 && !visiblePackages.some((p) => p.id === packageId)) {
      setPackageId(visiblePackages[0].id);
    }
  }, [visiblePackages, packageId]);

  const selectedPkg =
    visiblePackages.find((p) => p.id === packageId) ||
    visiblePackages[0] ||
    packages[0];

  // Sinkron add-on dari Master Fasilitas (fasilitas berbayar opsional + alat sewa aktif)
  const dynamicAddOns = React.useMemo(() => {
    const list: {
      id: string;
      label: string;
      price: number;
      weekendPrice: number;
      unit: 'malam' | 'paket' | 'orang';
      description: string;
      weekdayTaxMode: TaxMode;
      weekdayTaxValue: number;
      weekendTaxMode: TaxMode;
      weekendTaxValue: number;
      taxIncluded: boolean;
    }[] = [];

    facilities
      .filter((f) => f.status === 'Aktif' && f.isRentable && (f.weekdayPrice ?? 0) > 0)
      .forEach((f) => {
        list.push({
          id: `fac-${f.id}`,
          label: f.name,
          price: f.weekdayPrice ?? 0,
          weekendPrice: f.weekendPrice ?? Math.round((f.weekdayPrice ?? 0) * 1.2),
          unit: f.unitLabel || 'paket',
          description: f.description || `${f.category} · Sewa opsional`,
          weekdayTaxMode: f.weekdayTaxMode ?? taxSettings?.weekdayTaxMode ?? 'Persen',
          weekdayTaxValue: f.weekdayTaxValue ?? taxSettings?.weekdayTaxValue ?? 0,
          weekendTaxMode: f.weekendTaxMode ?? taxSettings?.weekendTaxMode ?? 'Persen',
          weekendTaxValue: f.weekendTaxValue ?? taxSettings?.weekendTaxValue ?? 0,
          taxIncluded: f.taxIncluded ?? taxSettings?.taxIncluded ?? false,
        });
      });

    if (equipment && equipment.length > 0) {
      equipment
        .filter(
          (eq) =>
            eq.status === 'Aktif' &&
            (eq.isOptionalPublic ?? eq.type !== 'Tenda & Akomodasi') &&
            (eq.weekdayPrice ?? 0) > 0
        )
        .forEach((eq) => {
          list.push({
            id: eq.addonId || eq.id,
            label: eq.name,
            price: eq.weekdayPrice ?? 0,
            weekendPrice: eq.weekendPrice ?? Math.round((eq.weekdayPrice ?? 0) * 1.2),
            unit: eq.unitLabel || 'paket',
            description: eq.description || `Stok tersedia ${eq.stock} unit.`,
            weekdayTaxMode: eq.weekdayTaxMode ?? taxSettings?.weekdayTaxMode ?? 'Persen',
            weekdayTaxValue: eq.weekdayTaxValue ?? eq.taxPct ?? taxSettings?.weekdayTaxValue ?? 0,
            weekendTaxMode: eq.weekendTaxMode ?? taxSettings?.weekendTaxMode ?? 'Persen',
            weekendTaxValue: eq.weekendTaxValue ?? eq.taxPct ?? taxSettings?.weekendTaxValue ?? 0,
            taxIncluded: eq.taxIncluded ?? taxSettings?.taxIncluded ?? false,
          });
        });
    }

    if (list.length === 0) {
      return ADDON_OPTIONS.map((a) => ({
        ...a,
        weekendPrice: Math.round(a.price * 1.2),
        weekdayTaxMode: taxSettings?.weekdayTaxMode ?? ('Persen' as TaxMode),
        weekdayTaxValue: taxSettings?.weekdayTaxValue ?? taxSettings?.taxPct ?? 0,
        weekendTaxMode: taxSettings?.weekendTaxMode ?? ('Persen' as TaxMode),
        weekendTaxValue: taxSettings?.weekendTaxValue ?? taxSettings?.taxPct ?? 0,
        taxIncluded: taxSettings?.taxIncluded ?? false,
      }));
    }
    return list;
  }, [facilities, equipment, taxSettings]);

  const nights = calcNights(checkInDate, checkOutDate);

  // Hitung malam weekday vs weekend (Sabtu = 6, Minggu = 0)
  const nightStats = React.useMemo(() => {
    const [y, m, d] = checkInDate.split('-').map(Number);
    let weekdayNights = 0;
    let weekendNights = 0;
    for (let i = 0; i < nights; i++) {
      const dt = new Date(y, (m || 1) - 1, (d || 1) + i);
      const dow = dt.getDay();
      if (dow === 0 || dow === 6) {
        weekendNights += 1;
      } else {
        weekdayNights += 1;
      }
    }
    return { weekdayNights, weekendNights };
  }, [checkInDate, nights]);

  const hasWeekendNight = nightStats.weekendNights > 0;
  const kavWeekend =
    selectedKav?.weekendPrice ?? Math.round((selectedKav?.pricePerNight || 0) * 1.2);
  const pkgWeekend =
    selectedPkg?.weekendPrice ??
    ((selectedPkg?.pricePerNight || 0) === 0
      ? 0
      : Math.round((selectedPkg?.pricePerNight || 0) * 1.2));

  const kavWdAmt = (selectedKav?.pricePerNight || 0) * nightStats.weekdayNights;
  const kavWeAmt = kavWeekend * nightStats.weekendNights;
  const kavlingTotal = kavWdAmt + kavWeAmt;

  const pkgWdAmt = (selectedPkg?.pricePerNight || 0) * nightStats.weekdayNights;
  const pkgWeAmt = pkgWeekend * nightStats.weekendNights;
  const packageTotal = pkgWdAmt + pkgWeAmt;

  // Hitung Extra Charge & Extra Bed per tamu tambahan
  const pkgMinGuests = selectedPkg?.minGuests ?? 1;
  const pkgMaxGuests = Math.min(
    selectedKav?.capacity ?? 12,
    selectedPkg?.maxGuests ?? selectedKav?.capacity ?? 12
  );
  const includedGuests = selectedPkg?.includedGuests ?? pkgMinGuests;
  const extraGuests =
    selectedPkg?.extraPersonChargeEnabled && guestCount > includedGuests
      ? guestCount - includedGuests
      : 0;

  const extraPersonWdRate = selectedPkg?.extraPersonWeekdayPrice ?? 0;
  const extraPersonWeRate = selectedPkg?.extraPersonWeekendPrice ?? extraPersonWdRate;
  const extraBedActive = Boolean(selectedPkg?.extraPersonIncludeExtraBed && useExtraBed);
  const extraBedWdRate = extraBedActive ? selectedPkg?.extraBedWeekdayPrice ?? 0 : 0;
  const extraBedWeRate = extraBedActive
    ? selectedPkg?.extraBedWeekendPrice ?? extraBedWdRate
    : 0;

  const extraChargeWdAmt =
    extraGuests * (extraPersonWdRate + extraBedWdRate) * nightStats.weekdayNights;
  const extraChargeWeAmt =
    extraGuests * (extraPersonWeRate + extraBedWeRate) * nightStats.weekendNights;
  const extraChargeTotal = extraChargeWdAmt + extraChargeWeAmt;

  const extraChargeTax =
    extraGuests > 0 && extraChargeTotal > 0
      ? calcDaySplitTax(
          extraChargeWdAmt,
          extraChargeWeAmt,
          nightStats.weekdayNights,
          nightStats.weekendNights,
          {
            weekdayTaxMode: selectedPkg?.extraChargeWeekdayTaxMode ?? 'Persen',
            weekdayTaxValue: selectedPkg?.extraChargeWeekdayTaxValue ?? 0,
            weekendTaxMode: selectedPkg?.extraChargeWeekendTaxMode ?? 'Persen',
            weekendTaxValue: selectedPkg?.extraChargeWeekendTaxValue ?? 0,
            taxIncluded: selectedPkg?.extraChargeTaxIncluded ?? false,
          },
          extraGuests
        )
      : 0;

  const addOnItems = dynamicAddOns
    .filter((a) => addOnIds.includes(a.id))
    .map((a) => {
      const wdAmt =
        a.unit === 'malam'
          ? a.price * nightStats.weekdayNights
          : a.unit === 'orang'
          ? hasWeekendNight
            ? 0
            : a.price * guestCount
          : hasWeekendNight
          ? 0
          : a.price;
      const weAmt =
        a.unit === 'malam'
          ? a.weekendPrice * nightStats.weekendNights
          : a.unit === 'orang'
          ? hasWeekendNight
            ? a.weekendPrice * guestCount
            : 0
          : hasWeekendNight
          ? a.weekendPrice
          : 0;
      const sub = wdAmt + weAmt;
      const taxAmount = calcDaySplitTax(
        wdAmt,
        weAmt,
        a.unit === 'malam' ? nightStats.weekdayNights : hasWeekendNight ? 0 : 1,
        a.unit === 'malam' ? nightStats.weekendNights : hasWeekendNight ? 1 : 0,
        {
          weekdayTaxMode: a.weekdayTaxMode,
          weekdayTaxValue: a.weekdayTaxValue,
          weekendTaxMode: a.weekendTaxMode,
          weekendTaxValue: a.weekendTaxValue,
          taxIncluded: a.taxIncluded,
        },
        a.unit === 'orang' ? guestCount : 1
      );
      return {
        ...a,
        subtotal: sub,
        taxAmount,
      };
    });
  const addOnTotal = addOnItems.reduce((sum, item) => sum + item.subtotal, 0);

  const kavTaxAmount = calcDaySplitTax(
    kavWdAmt,
    kavWeAmt,
    nightStats.weekdayNights,
    nightStats.weekendNights,
    {
      weekdayTaxMode: selectedKav?.weekdayTaxMode ?? taxSettings?.weekdayTaxMode ?? 'Persen',
      weekdayTaxValue:
        selectedKav?.weekdayTaxValue ??
        selectedKav?.taxPct ??
        taxSettings?.weekdayTaxValue ??
        taxSettings?.taxPct ??
        0,
      weekendTaxMode: selectedKav?.weekendTaxMode ?? taxSettings?.weekendTaxMode ?? 'Persen',
      weekendTaxValue:
        selectedKav?.weekendTaxValue ??
        selectedKav?.taxPct ??
        taxSettings?.weekendTaxValue ??
        taxSettings?.taxPct ??
        0,
      taxIncluded: selectedKav?.taxIncluded ?? taxSettings?.taxIncluded ?? false,
    }
  );

  const pkgTaxAmount = calcDaySplitTax(
    pkgWdAmt,
    pkgWeAmt,
    nightStats.weekdayNights,
    nightStats.weekendNights,
    {
      weekdayTaxMode: selectedPkg?.weekdayTaxMode ?? taxSettings?.weekdayTaxMode ?? 'Persen',
      weekdayTaxValue:
        selectedPkg?.weekdayTaxValue ??
        selectedPkg?.taxPct ??
        taxSettings?.weekdayTaxValue ??
        taxSettings?.taxPct ??
        0,
      weekendTaxMode: selectedPkg?.weekendTaxMode ?? taxSettings?.weekendTaxMode ?? 'Persen',
      weekendTaxValue:
        selectedPkg?.weekendTaxValue ??
        selectedPkg?.taxPct ??
        taxSettings?.weekendTaxValue ??
        taxSettings?.taxPct ??
        0,
      taxIncluded: selectedPkg?.taxIncluded ?? taxSettings?.taxIncluded ?? false,
    }
  );

  const servicePct = taxSettings?.servicePct ?? 0;
  const itemTaxTotal =
    kavTaxAmount +
    pkgTaxAmount +
    extraChargeTax +
    addOnItems.reduce((s, a) => s + a.taxAmount, 0);
  const baseSubtotal = kavlingTotal + packageTotal + extraChargeTotal + addOnTotal;
  const serviceAmount = Math.round(baseSubtotal * (servicePct / 100));
  const taxAndServiceTotal = itemTaxTotal + serviceAmount;

  const subtotal = baseSubtotal + taxAndServiceTotal;
  const uniqueCode = 123;
  const totalAmount = subtotal + uniqueCode;
  const dpAmount = Math.round(subtotal * 0.5);
  const payNowAmount = dpAmount + uniqueCode;
  const remainingAmount = totalAmount - payNowAmount;

  const pricing = {
    nights,
    kav: selectedKav,
    pkg: selectedPkg,
    kavlingTotal,
    packageTotal,
    extraGuests,
    extraChargeTotal,
    extraBedActive,
    addOnItems,
    addOnTotal,
    taxAndServiceTotal,
    subtotal,
    uniqueCode,
    totalAmount,
    dpAmount,
    payNowAmount,
    remainingAmount,
  };

  const matchedHeroLahan = lahans.find((l) => l.name === pricing.kav?.lahan);
  const matchedHeroSpot = spots.find((s) => s.name === pricing.kav?.spot);
  const heroKavPhoto =
    pricing.kav?.photoUrl ||
    buildSvgPhotoDataUrl(
      'kavling',
      pricing.kav?.name || 'Kavling',
      `${pricing.kav?.lahan || ''} · ${pricing.kav?.spot || ''}`
    );
  const heroLahanPhoto =
    matchedHeroLahan?.photoUrl ||
    buildSvgPhotoDataUrl('lahan', pricing.kav?.lahan || 'Lahan', 'Area camping utama');
  const heroSpotPhoto =
    matchedHeroSpot?.photoUrl ||
    buildSvgPhotoDataUrl('spot', pricing.kav?.spot || 'Spot', 'Zona pilihan');

  const brandName = appearance?.brandName || 'Lembayung Pinus';
  const heroTitle = appearance?.heroTitle || 'Camping nyaman, booking tanpa antre.';
  const heroDescription =
    appearance?.heroDescription ||
    'Pilih tanggal, kavling, dan paket tenda dalam satu alur. Harga langsung terlihat, pembayaran QRIS, lalu tunjukkan e-tiket saat datang.';
  const showRemainingSlots = appearance?.showRemainingSlots ?? true;
  const showRating = appearance?.showRating ?? true;
  const showPrice = appearance?.showPrice ?? true;

  const currentDraft: PublicDraftOrder = {
    bookingCode,
    guestName: guestName.trim() || 'Rani Saputra',
    guestPhone: guestPhone.trim() || '0815-4412-9088',
    guestCount,
    kavlingId,
    packageId: selectedPkg?.id || packageId,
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

  const validateAndProceed = () => {
    if (checkOutDate <= checkInDate) {
      setFormError('Tanggal check-out harus setelah tanggal check-in.');
      onNotifyToast('Tanggal check-out harus setelah check-in.');
      return;
    }
    const blocked = getBlockedDateInRange(
      pricing.kav.id,
      checkInDate,
      checkOutDate,
      kavlingDateStatuses
    );
    if (blocked) {
      const msg = `${pricing.kav.name} berstatus ${blocked.entry.status} pada ${blocked.isoDate}: ${blocked.entry.reason}`;
      setFormError(msg);
      onNotifyToast(msg);
      return;
    }
    if (guestCount < pkgMinGuests) {
      const msg = `Paket ${pricing.pkg.name} minimal untuk ${pkgMinGuests} tamu.`;
      setFormError(msg);
      onNotifyToast(msg);
      return;
    }
    if (guestCount > pkgMaxGuests) {
      const msg = `Jumlah tamu (${guestCount}) melebihi batas maksimal ${pkgMaxGuests} orang untuk ${pricing.kav.name} / ${pricing.pkg.name}.`;
      setFormError(msg);
      onNotifyToast(msg);
      return;
    }
    setFormError(null);
    setPaymentState('waiting_payment');
    setPublicScreen('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    validateAndProceed();
  };

  const loadReservationIntoDraft = (r: Reservation) => {
    const matchedKav =
      kavlings.find((k) => k.name === r.kavling) || kavlings[0];
    const matchedPkg =
      packages.find((p) => p.name === r.packageName) || packages[0];
    setBookingCode(r.bookingCode);
    setGuestName(r.guestName);
    setGuestPhone(r.guestPhone);
    setGuestCount(r.guestCount);
    setKavlingId(matchedKav.id);
    setPackageId(matchedPkg.id);
    setCheckInDate(r.checkInDate);
    setCheckOutDate(r.checkOutDate);
    setNotes(r.notes || '');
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
              {brandName}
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
            onClick={() => setPublicScreen('products')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              publicScreen === 'products' ||
              publicScreen === 'product_detail' ||
              publicScreen === 'booking' ||
              publicScreen === 'payment'
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                : 'text-[#344B73] hover:text-[#1D4ED8]'
            }`}
          >
            Camping
          </button>
          <button
            type="button"
            onClick={() => setPublicScreen('status')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              publicScreen === 'status'
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                : 'text-[#344B73] hover:text-[#1D4ED8]'
            }`}
          >
            Status booking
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
        {publicScreen === 'products' ? (
          <PublicProductsView
            kavlings={kavlings}
            lahans={lahans}
            spots={spots}
            kavlingDateStatuses={kavlingDateStatuses}
            navLabels={navLabels}
            checkInDate={checkInDate}
            checkOutDate={checkOutDate}
            guestCount={guestCount}
            onChangeDates={(ci, co, g) => {
              setCheckInDate(ci);
              setCheckOutDate(co);
              setGuestCount(g);
              onNotifyToast('Ketersediaan kavling diperbarui.');
            }}
            onSelectDetail={(id) => {
              setDetailKavlingId(id);
              setPublicScreen('product_detail');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : publicScreen === 'product_detail' ? (
          <PublicProductDetailView
            kavling={
              kavlings.find((k) => k.id === detailKavlingId) || kavlings[0]
            }
            packages={packages}
            lahans={lahans}
            spots={spots}
            facilities={facilities}
            kavlingDateStatuses={kavlingDateStatuses}
            navLabels={navLabels}
            checkInDate={checkInDate}
            checkOutDate={checkOutDate}
            onBackToCatalog={() => setPublicScreen('products')}
            onSelectDateAndBook={(id) => {
              setKavlingId(id);
              setPublicScreen('booking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : publicScreen === 'status' ? (
          <PublicStatusView
            reservations={reservations}
            onPayNow={(r) => {
              loadReservationIntoDraft(r);
              setPaymentState('waiting_payment');
              setPublicScreen('payment');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenTicketFor={(r) => {
              loadReservationIntoDraft(r);
              setPublicScreen('eticket');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : publicScreen === 'payment' ? (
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
                  {heroTitle}
                </h1>
                <p className="text-sm text-[#344B73] leading-relaxed max-w-xl">
                  {heroDescription}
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

              {/* Galeri Foto Lahan, Spot & Kavling Terpilih */}
              <div className="relative rounded-2xl border border-[#DCE7F5] bg-white p-2.5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-2">
                <div className="relative">
                  <img
                    src={heroKavPhoto}
                    alt={pricing.kav.name}
                    className="w-full h-[210px] object-cover rounded-xl border border-[#DCE7F5] bg-[#F4F8FD]"
                  />

                  {showRating && (
                    <div className="absolute top-3 left-3 bg-white border border-[#DCE7F5] rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B1F4B]">
                      <Star
                        className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]"
                        strokeWidth={1.8}
                      />
                      <span className="font-mono-tabular">4.9</span>
                      <span className="font-normal text-[#647DA6]">
                        · 320+ ulasan
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
                    <img
                      src={heroLahanPhoto}
                      alt={pricing.kav.lahan}
                      className="w-11 h-9 rounded-lg object-cover border border-[#DCE7F5] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#647DA6]">{areaLabel}</div>
                      <div className="text-[11px] font-bold text-[#0B1F4B] truncate">
                        {pricing.kav.lahan}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
                    <img
                      src={heroSpotPhoto}
                      alt={pricing.kav.spot}
                      className="w-11 h-9 rounded-lg object-cover border border-[#DCE7F5] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] text-[#647DA6]">{spotLabel}</div>
                      <div className="text-[11px] font-bold text-[#0B1F4B] truncate">
                        {pricing.kav.spot}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-3 py-2 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#0B1F4B]">
                      {pricing.kav.name} · {pricing.kav.lahan}
                    </div>
                    <div className="text-[11px] text-[#647DA6]">
                      {pricing.kav.spot} · Kapasitas {pricing.kav.capacity} orang
                    </div>
                  </div>
                  {showRemainingSlots && (
                    <span className="inline-flex items-center rounded-md px-2 py-1 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                      Tersisa {pricing.kav.remainingSlots}
                    </span>
                  )}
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

                  {formError && (
                    <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C]">
                      {formError}
                    </div>
                  )}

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
                          {Array.from(
                            { length: Math.max(8, selectedKav?.capacity || 8, selectedPkg?.maxGuests || 8) },
                            (_, i) => i + 1
                          ).map((n) => (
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
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#0B1F4B]">
                      Pilih {unitLabel.toLowerCase()}
                    </h2>
                    <span className="text-[11px] text-[#647DA6]">
                      Foto &amp; ketersediaan per tanggal check-in
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {visibleKavlings.map((k) => {
                      const isFull = k.remainingSlots === 0;
                      const blocked = getBlockedDateInRange(
                        k.id,
                        checkInDate,
                        checkOutDate,
                        kavlingDateStatuses
                      );
                      const disabled = isFull || Boolean(blocked);
                      const isSelected = kavlingId === k.id;
                      const kPhoto =
                        k.photoUrl ||
                        buildSvgPhotoDataUrl('kavling', k.name, `${k.lahan} · ${k.spot}`);

                      return (
                        <button
                          key={k.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => setKavlingId(k.id)}
                          className={`text-left p-3.5 rounded-2xl transition-colors ${
                            disabled
                              ? 'bg-[#F4F8FD] border border-[#DCE7F5] opacity-70 cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#F8FBFF] border-[1.5px] border-[#1D4ED8]'
                              : 'bg-white border border-[#E0E9F6] hover:border-[#93B8F3]'
                          }`}
                        >
                          <img
                            src={kPhoto}
                            alt={k.name}
                            className="w-full h-28 object-cover rounded-xl border border-[#DCE7F5] mb-3 bg-[#F4F8FD]"
                          />

                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-[#0B1F4B]">
                                {k.name}
                              </div>
                              <div className="text-xs text-[#647DA6] mt-0.5">
                                {k.lahan} · {k.spot} · maks {k.capacity} org
                              </div>
                            </div>

                            {blocked ? (
                              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                                {blocked.entry.status}
                              </span>
                            ) : (
                              showRemainingSlots &&
                              (isFull ? (
                                <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]">
                                  Penuh
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                                  Sisa {k.remainingSlots}
                                </span>
                              ))
                            )}
                          </div>

                          {blocked && (
                            <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#92400E]">
                              {blocked.isoDate}: {blocked.entry.reason}
                            </div>
                          )}

                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {k.features.map((feat) => (
                              <span
                                key={feat}
                                className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] bg-[#F4F8FD] text-[#344B73] border border-[#DCE7F5]"
                              >
                                {feat}
                              </span>
                            ))}
                          </div>

                          {showPrice && (
                            <div className="mt-3 pt-2.5 border-t border-[#EEF4FC] flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                                {formatRupiahNoSpace(k.pricePerNight)}/malam
                              </span>
                              {(k.weekendPrice ?? 0) > k.pricePerNight && (
                                <span className="font-mono-tabular text-[11px] text-[#647DA6]">
                                  Weekend {formatRupiahNoSpace(k.weekendPrice || 0)}
                                </span>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Pilih paket (difilter sesuai spot kavling) */}
                <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#0B1F4B]">
                      Pilih {paketLabel.toLowerCase()} ({selectedKav?.spot})
                    </h2>
                    <span className="text-[11px] text-[#647DA6]">
                      Menampilkan paket yang tersedia di {selectedKav?.spot}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {visiblePackages.map((p) => {
                      const selected = selectedPkg?.id === p.id;
                      const pkgFacilities = (p.facilityIds || [])
                        .map((fid) => facilities.find((f) => f.id === fid))
                        .filter(Boolean) as FacilityItem[];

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
                            <div className="space-y-1.5">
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
                              <p className="text-xs text-[#647DA6]">
                                {p.description}
                              </p>

                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#344B73]">
                                <span className="px-2 py-0.5 rounded bg-[#F4F8FD] border border-[#DCE7F5]">
                                  Min {p.minGuests || 1} · Maks {p.maxGuests || selectedKav?.capacity} tamu
                                </span>
                                {p.extraPersonChargeEnabled && (
                                  <span className="px-2 py-0.5 rounded bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8]">
                                    Ekstra &gt;{p.includedGuests || p.minGuests || 2} org:{' '}
                                    {formatRupiahNoSpace(p.extraPersonWeekdayPrice || 0)}/org
                                    {p.extraPersonIncludeExtraBed
                                      ? ` (+ Extra Bed ${formatRupiahNoSpace(p.extraBedWeekdayPrice || 0)})`
                                      : ' (tanpa extra bed)'}
                                  </span>
                                )}
                              </div>

                              {pkgFacilities.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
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
                                            ? `${formatRupiahNoSpace(f.weekdayPrice || 0)}`
                                            : 'Gratis'}
                                        </span>
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="text-right whitespace-nowrap shrink-0">
                            <div className="font-mono-tabular text-xs font-bold text-[#0B1F4B]">
                              {p.pricePerNight === 0
                                ? 'Gratis'
                                : `${formatRupiahNoSpace(p.pricePerNight)}/malam`}
                            </div>
                            {(p.weekendPrice ?? 0) > p.pricePerNight && (
                              <div className="font-mono-tabular text-[11px] text-[#647DA6] mt-0.5">
                                Weekend {formatRupiahNoSpace(p.weekendPrice || 0)}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Info & Pilihan Extra Charge / Extra Bed jika melebihi tamu termasuk */}
                  {selectedPkg?.extraPersonChargeEnabled && extraGuests > 0 && (
                    <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#0B1F4B]">
                          Extra charge {extraGuests} tamu tambahan (&gt;{includedGuests} org)
                        </span>
                        <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                          +{formatRupiahNoSpace(extraChargeTotal)}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#344B73]">
                        Tarif tamu ekstra: {formatRupiahNoSpace(extraPersonWdRate)}/malam (WD) ·{' '}
                        {formatRupiahNoSpace(extraPersonWeRate)}/malam (WE) · Pajak{' '}
                        {formatTaxBadge(
                          selectedPkg.extraChargeWeekdayTaxMode || 'Persen',
                          selectedPkg.extraChargeWeekdayTaxValue ?? 0,
                          selectedPkg.extraChargeWeekendTaxMode || 'Persen',
                          selectedPkg.extraChargeWeekendTaxValue ?? 0,
                          selectedPkg.extraChargeTaxIncluded
                        )}
                      </div>
                      {selectedPkg.extraPersonIncludeExtraBed ? (
                        <label className="flex items-center gap-2 pt-1 text-xs font-semibold text-[#0B1F4B] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={useExtraBed}
                            onChange={(e) => setUseExtraBed(e.target.checked)}
                          />
                          <span>
                            Sertakan Extra Bed (+{formatRupiahNoSpace(selectedPkg.extraBedWeekdayPrice || 0)}
                            /malam WD · {formatRupiahNoSpace(selectedPkg.extraBedWeekendPrice ?? selectedPkg.extraBedWeekdayPrice ?? 0)}
                            /malam WE per tamu ekstra)
                          </span>
                        </label>
                      ) : (
                        <div className="text-[11px] text-[#647DA6]">
                          Paket ini mengenakan biaya tamu ekstra tanpa Extra Bed.
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {/* 4. Tambahan & Fasilitas Sewa */}
                <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
                  <h2 className="text-base font-bold text-[#0B1F4B]">
                    Tambahan &amp; {fasLabel} Sewa
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {dynamicAddOns.map((a) => {
                      const checked = addOnIds.includes(a.id);
                      const displayRate = hasWeekendNight ? a.weekendPrice : a.price;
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
                              {formatRupiahNoSpace(displayRate)}/{a.unit}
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
                    {pricing.kav.name} · {pricing.nights} malam · {guestCount} tamu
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
                  {pricing.extraChargeTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#344B73]">
                        Extra {pricing.extraGuests} tamu
                        {pricing.extraBedActive ? ' + Extra Bed' : ''}
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                        {formatRupiahNoSpace(pricing.extraChargeTotal)}
                      </span>
                    </div>
                  )}
                  {pricing.addOnItems.map((a) => (
                    <div key={a.id} className="flex justify-between">
                      <span className="text-[#344B73]">{a.label}</span>
                      <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                        {formatRupiahNoSpace(a.subtotal)}
                      </span>
                    </div>
                  ))}
                  {pricing.taxAndServiceTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#344B73]">Pajak &amp; service</span>
                      <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                        {formatRupiahNoSpace(pricing.taxAndServiceTotal)}
                      </span>
                    </div>
                  )}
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
                onClick={validateAndProceed}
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
              <span>{brandName}</span>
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
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-sm p-5 shadow-[0_6px_20px_rgba(12,34,88,0.14)] space-y-4">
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
