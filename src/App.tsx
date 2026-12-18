import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { AlurBookingView } from './components/AlurBookingView';
import {
  AuditLogView,
  LaporanView,
  PelangganView,
  VerifikasiPembayaranView,
} from './components/FinanceAndOpsViews';
import {
  FasilitasView,
  KavlingView,
  LahanView,
  PaketView,
  SpotView,
  VoucherView,
} from './components/MasterCampViews';
import { PublicBookingView } from './components/PublicBookingView';
import { PublicPaymentStatus } from './components/PublicCheckoutViews';
import { ComingSoonView, RefundView } from './components/RefundAndStubsView';
import {
  DetailDrawer,
  NewReservationModal,
  TicketModal,
} from './components/ReservationModals';
import { PrinterSelectionModal, ThermalPrinterItem } from './components/PrinterSelectionModal';
import { ReservasiView } from './components/ReservasiView';
import { ScanQrView } from './components/ScanQrView';
import {
  PengaturanLaporanView,
  PenggunaView,
  PeranIzinView,
} from './components/SettingsAccessAndReportViews';
import {
  PengaturanLabelView,
  PengaturanNotifikasiView,
  PengaturanPembayaranView,
  PengaturanReservasiView,
  PengaturanTampilanView,
  PengaturanTokoView,
  TemplatePesanView,
} from './components/SettingsGeneralViews';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import {
  createInitialJune2026Calendar,
  INITIAL_APPEARANCE_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BOOKING_FLOW_CONFIGS,
  INITIAL_EQUIPMENT,
  INITIAL_FACILITIES,
  INITIAL_FACILITY_CATEGORIES,
  INITIAL_KAVLING_DATE_STATUSES,
  INITIAL_LAHAN_LIST,
  INITIAL_MESSAGE_TEMPLATES,
  INITIAL_NAVIGATION_LABELS,
  INITIAL_NOTIFICATION_SETTINGS,
  INITIAL_PAYMENT_SETTINGS,
  INITIAL_PRICING_TAX_SETTINGS,
  INITIAL_RECONCILIATION_ROWS,
  INITIAL_REPORT_SETTINGS,
  INITIAL_RESERVATION_SETTINGS,
  INITIAL_ROLES,
  INITIAL_SPOT_LIST,
  INITIAL_STAFF_USERS,
  INITIAL_STORE_SETTINGS,
  INITIAL_UNMATCHED_EVENTS,
  INITIAL_VERIFICATION_CASES,
  INITIAL_VERIFICATION_HISTORY,
  INITIAL_VOUCHERS,
} from './data/campMasterAndSettings';
import {
  ADDON_OPTIONS,
  calcNights,
  formatRupiahNoSpace,
  INITIAL_NOTIFICATIONS,
  INITIAL_REFUND_QUEUE,
  INITIAL_RESERVATIONS,
  KAVLING_OPTIONS,
  PACKAGES_CATALOG,
} from './data/reservations';
import {
  AdminScreen,
  AppearanceSettingsState,
  AppMode,
  AppNotification,
  AuditLogEntry,
  BookingFlowChannel,
  BookingFlowChannelConfig,
  CashierShiftState,
  EquipmentItem,
  FacilityItem,
  JuneCalendarDayInfo,
  KavlingDateStatusEntry,
  KavlingOption,
  LahanItem,
  MessageTemplateItem,
  NavigationLabelsSettings,
  NotificationSettingsState,
  PackageOption,
  PaymentSettingsState,
  PaymentVerificationCase,
  PricingTaxSettings,
  PublicDraftOrder,
  ReconciliationRow,
  RefundRequest,
  ReportSettingsState,
  Reservation,
  ReservationSettingsState,
  RoleDefinition,
  SpotItem,
  StaffUser,
  StatusFilterOption,
  StoreSettingsState,
  UnmatchedPaymentEvent,
  VerificationHistoryRow,
  VoucherItem,
} from './types/reservation';

interface ScanActivityItem {
  id: string;
  guestName: string;
  bookingCode: string;
  kavling: string;
  time: string;
  action: 'Check-in' | 'Check-out';
}

const INITIAL_SCAN_ACTIVITIES: ScanActivityItem[] = [
  {
    id: 'act-1',
    guestName: 'Nadia Putri',
    bookingCode: 'LP-2406-027',
    kavling: 'Cemara 03',
    time: '10:24',
    action: 'Check-in',
  },
  {
    id: 'act-2',
    guestName: 'Rizky Maulana',
    bookingCode: 'LP-2406-025',
    kavling: 'Pinus 02',
    time: '11:42',
    action: 'Check-out',
  },
];

const INITIAL_CASHIER_SHIFT: CashierShiftState = {
  shiftDate: '16 Jun 2026',
  cashierName: 'Adi Pratama',
  openingCash: 500000,
  cashOut: 0,
  zReportCountToday: 0,
  lastZClosedAt: null,
  transactions: [
    {
      id: 'trx-1',
      bookingCode: 'LP-2406-031',
      guestName: 'Alya Rahmawati',
      time: '09:12',
      method: 'qris_transfer',
      amount: 675123,
      discount: 50000,
    },
    {
      id: 'trx-2',
      bookingCode: 'LP-2406-029',
      guestName: 'Siti Nurhaliza',
      time: '09:40',
      method: 'qris_transfer',
      amount: 1140123,
      discount: 100000,
    },
    {
      id: 'trx-3',
      bookingCode: 'LP-2406-027',
      guestName: 'Nadia Putri',
      time: '10:24',
      method: 'cash',
      amount: 760123,
      discount: 0,
    },
    {
      id: 'trx-4',
      bookingCode: 'LP-2406-028',
      guestName: 'Dimas Saputra',
      time: '11:15',
      method: 'cash',
      amount: 650000,
      discount: 0,
    },
  ],
};

export default function App() {
  const [mode, setMode] = React.useState<AppMode>('admin');
  const [screen, setScreen] = React.useState<AdminScreen>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Operasional & Keuangan state
  const [reservations, setReservations] =
    React.useState<Reservation[]>(INITIAL_RESERVATIONS);
  const [refundQueue, setRefundQueue] =
    React.useState<RefundRequest[]>(INITIAL_REFUND_QUEUE);
  const [notifications, setNotifications] = React.useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [scanActivities, setScanActivities] = React.useState<
    ScanActivityItem[]
  >(INITIAL_SCAN_ACTIVITIES);

  // Master Camp state
  const [lahans, setLahans] = React.useState<LahanItem[]>(INITIAL_LAHAN_LIST);
  const [spots, setSpots] = React.useState<SpotItem[]>(INITIAL_SPOT_LIST);
  const [kavlings, setKavlings] =
    React.useState<KavlingOption[]>(KAVLING_OPTIONS);
  const [packages, setPackages] =
    React.useState<PackageOption[]>(PACKAGES_CATALOG);
  const [facilities, setFacilities] =
    React.useState<FacilityItem[]>(INITIAL_FACILITIES);
  const [facilityCategories, setFacilityCategories] = React.useState<string[]>(
    INITIAL_FACILITY_CATEGORIES
  );
  const [equipment, setEquipment] =
    React.useState<EquipmentItem[]>(INITIAL_EQUIPMENT);
  const [kavlingDateStatuses, setKavlingDateStatuses] = React.useState<
    Record<string, KavlingDateStatusEntry>
  >(INITIAL_KAVLING_DATE_STATUSES);
  const [vouchers, setVouchers] =
    React.useState<VoucherItem[]>(INITIAL_VOUCHERS);
  const [printerConnected, setPrinterConnected] = React.useState(false);
  const [connectedPrinterId, setConnectedPrinterId] = React.useState<
    string | null
  >(null);
  const [printerModalOpen, setPrinterModalOpen] = React.useState(false);

  // Pengaturan state
  const [navLabels, setNavLabels] = React.useState<NavigationLabelsSettings>(
    INITIAL_NAVIGATION_LABELS
  );
  const [storeSettings, setStoreSettings] =
    React.useState<StoreSettingsState>(INITIAL_STORE_SETTINGS);
  const [reservationSettings, setReservationSettings] =
    React.useState<ReservationSettingsState>(INITIAL_RESERVATION_SETTINGS);
  const [paymentSettings, setPaymentSettings] =
    React.useState<PaymentSettingsState>(INITIAL_PAYMENT_SETTINGS);
  const [notificationSettings, setNotificationSettings] =
    React.useState<NotificationSettingsState>(INITIAL_NOTIFICATION_SETTINGS);
  const [messageTemplates, setMessageTemplates] =
    React.useState<MessageTemplateItem[]>(INITIAL_MESSAGE_TEMPLATES);
  const [appearanceSettings, setAppearanceSettings] =
    React.useState<AppearanceSettingsState>(INITIAL_APPEARANCE_SETTINGS);
  const [staffUsers, setStaffUsers] =
    React.useState<StaffUser[]>(INITIAL_STAFF_USERS);
  const [roles, setRoles] = React.useState<RoleDefinition[]>(INITIAL_ROLES);
  const [reportSettings, setReportSettings] =
    React.useState<ReportSettingsState>(INITIAL_REPORT_SETTINGS);

  // Verifikasi, Harga, Alur, Audit state
  const [verificationCases, setVerificationCases] =
    React.useState<PaymentVerificationCase[]>(INITIAL_VERIFICATION_CASES);
  const [verificationHistory, setVerificationHistory] =
    React.useState<VerificationHistoryRow[]>(INITIAL_VERIFICATION_HISTORY);
  const [reconciliationRows] = React.useState<ReconciliationRow[]>(
    INITIAL_RECONCILIATION_ROWS
  );
  const [unmatchedEvents, setUnmatchedEvents] = React.useState<
    UnmatchedPaymentEvent[]
  >(INITIAL_UNMATCHED_EVENTS);
  const [pricingTaxSettings, setPricingTaxSettings] =
    React.useState<PricingTaxSettings>(INITIAL_PRICING_TAX_SETTINGS);
  const [calendarDays, setCalendarDays] = React.useState<JuneCalendarDayInfo[]>(
    createInitialJune2026Calendar
  );
  const [bookingFlowConfigs, setBookingFlowConfigs] = React.useState<
    Record<BookingFlowChannel, BookingFlowChannelConfig>
  >(INITIAL_BOOKING_FLOW_CONFIGS);
  const [auditLogs, setAuditLogs] =
    React.useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const [reservasiFilters, setReservasiFilters] = React.useState<
    StatusFilterOption[]
  >([]);
  const [cashierShift, setCashierShift] = React.useState<CashierShiftState>(
    INITIAL_CASHIER_SHIFT
  );
  const [selectedDetailId, setSelectedDetailId] = React.useState<string | null>(
    null
  );
  const [ticketTarget, setTicketTarget] = React.useState<Reservation | null>(
    null
  );
  const [newModalOpen, setNewModalOpen] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const showToast = React.useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const appendAudit = React.useCallback(
    (
      actor: string,
      action: string,
      entity: string,
      beforeAfter: string,
      reason: string
    ) => {
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now()}`,
          time: '16 Jun 2026 · Baru saja',
          actor,
          action,
          entity,
          beforeAfter,
          reason,
        },
        ...prev,
      ]);
    },
    []
  );

  React.useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const verifyBadgeCount = reservations.filter(
    (r) => r.status === 'Perlu verifikasi'
  ).length;
  const refundBadgeCount = refundQueue.filter(
    (rf) => rf.status === 'Perlu ditinjau' || rf.status === 'Butuh approval 2'
  ).length;
  const waitingCheckInCount = reservations.filter(
    (r) => r.checkInDate === '2026-06-16' && r.status === 'Terkonfirmasi'
  ).length;

  const selectedDetailReservation = selectedDetailId
    ? reservations.find((r) => r.id === selectedDetailId) || null
    : null;

  // Handlers Reservasi (Follow-up #1: Verifikasi DP tidak langsung Lunas)
  const handleAcceptPayment = (r: Reservation) => {
    const isInitialDpVerification =
      r.status === 'Perlu verifikasi' && r.paidAmount < r.totalAmount;
    const nextPaid = isInitialDpVerification
      ? r.paidAmount > 0
        ? r.paidAmount
        : Math.round(r.totalAmount * 0.5)
      : r.totalAmount;
    const isLunas = nextPaid >= r.totalAmount;

    setReservations((prev) =>
      prev.map((item) => {
        if (item.id !== r.id) return item;
        return {
          ...item,
          paidAmount: nextPaid,
          status: 'Terkonfirmasi',
          paymentStatus: isLunas ? 'Lunas' : 'DP 50%',
          paymentMethod: item.paymentMethod || 'QRIS · Terverifikasi',
          timeline: [
            {
              id: `tl-${Date.now()}`,
              time: '16 Jun 2026 · Baru saja',
              title: isLunas
                ? 'Pelunasan diterima & diverifikasi'
                : 'Pembayaran DP diterima & diverifikasi',
              detail: `${formatRupiahNoSpace(nextPaid)} terverifikasi (${
                isLunas ? 'Lunas' : 'DP 50%'
              }). E-tiket dikirim.`,
              actor: 'Adi Pratama',
            },
            ...item.timeline,
          ],
        };
      })
    );

    setVerificationCases((prev) =>
      prev.map((c) =>
        c.bookingCode === r.bookingCode ? { ...c, status: 'Diterima' } : c
      )
    );
    const addedAmount = Math.max(0, nextPaid - r.paidAmount);
    const recordedAmount = addedAmount > 0 ? addedAmount : nextPaid;
    if (recordedAmount > 0) {
      setCashierShift((prev) => ({
        ...prev,
        transactions: [
          ...prev.transactions,
          {
            id: `trx-${Date.now()}`,
            bookingCode: r.bookingCode,
            guestName: r.guestName,
            time: '12:00',
            method: (r.paymentMethod || '').toLowerCase().includes('kasir')
              ? 'cash'
              : 'qris_transfer',
            amount: recordedAmount,
            discount: 0,
          },
        ],
      }));
    }
    appendAudit(
      'Adi Pratama',
      'Terima pembayaran',
      r.bookingCode,
      `${r.status} → Terkonfirmasi`,
      isLunas ? 'Pelunasan cocok' : 'Bukti DP cocok'
    );
    showToast(
      `Pembayaran ${r.guestName} diterima. E-tiket dikirim via WhatsApp & email.`
    );
  };

  const handleRemindPayment = (r: Reservation) => {
    showToast(
      `Pengingat pelunasan ${r.bookingCode} dikirim ke WhatsApp ${r.guestName}.`
    );
  };

  const handleCheckIn = (r: Reservation) => {
    const nowTime = '12:05';
    setReservations((prev) =>
      prev.map((item) => {
        if (item.id !== r.id) return item;
        return {
          ...item,
          status: 'Check-in',
          checkedInAt: nowTime,
          timeline: [
            {
              id: `tl-${Date.now()}`,
              time: `16 Jun 2026 · ${nowTime}`,
              title: 'Check-in tamu selesai',
              detail: `Tamu masuk ke kavling ${item.kavling}`,
              actor: 'Adi Pratama',
            },
            ...item.timeline,
          ],
        };
      })
    );
    setScanActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        guestName: r.guestName,
        bookingCode: r.bookingCode,
        kavling: r.kavling,
        time: nowTime,
        action: 'Check-in',
      },
      ...prev,
    ]);
    appendAudit(
      'Adi Pratama',
      'Check-in',
      r.bookingCode,
      `${r.status} → Check-in`,
      'Scan QR pos'
    );
    showToast(`Check-in ${r.guestName} (${r.kavling}) berhasil dicatat.`);
  };

  const handleAcceptPaymentAndCheckIn = (r: Reservation) => {
    const nowTime = '12:08';
    setReservations((prev) =>
      prev.map((item) => {
        if (item.id !== r.id) return item;
        return {
          ...item,
          paidAmount: item.totalAmount,
          paymentStatus: 'Lunas',
          status: 'Check-in',
          checkedInAt: nowTime,
          timeline: [
            {
              id: `tl-${Date.now()}`,
              time: `16 Jun 2026 · ${nowTime}`,
              title: 'Pelunasan & check-in selesai',
              detail: `Lunas di pos (${formatRupiahNoSpace(item.totalAmount)})`,
              actor: 'Adi Pratama',
            },
            ...item.timeline,
          ],
        };
      })
    );
    setScanActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        guestName: r.guestName,
        bookingCode: r.bookingCode,
        kavling: r.kavling,
        time: nowTime,
        action: 'Check-in',
      },
      ...prev,
    ]);
    const cashAdded = Math.max(0, r.totalAmount - r.paidAmount);
    if (cashAdded > 0) {
      setCashierShift((prev) => ({
        ...prev,
        transactions: [
          ...prev.transactions,
          {
            id: `trx-${Date.now()}`,
            bookingCode: r.bookingCode,
            guestName: r.guestName,
            time: nowTime,
            method: 'cash',
            amount: cashAdded,
            discount: 0,
          },
        ],
      }));
    }
    showToast(`Pelunasan & check-in ${r.guestName} berhasil dikonfirmasi.`);
  };

  const handleCheckOut = (r: Reservation) => {
    const nowTime = '12:10';
    setReservations((prev) =>
      prev.map((item) => {
        if (item.id !== r.id) return item;
        return {
          ...item,
          status: 'Check-out',
          checkedOutAt: nowTime,
          timeline: [
            {
              id: `tl-${Date.now()}`,
              time: `16 Jun 2026 · ${nowTime}`,
              title: 'Check-out selesai',
              detail: `Kavling ${item.kavling} selesai digunakan`,
              actor: 'Adi Pratama',
            },
            ...item.timeline,
          ],
        };
      })
    );
    setScanActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        guestName: r.guestName,
        bookingCode: r.bookingCode,
        kavling: r.kavling,
        time: nowTime,
        action: 'Check-out',
      },
      ...prev,
    ]);
    showToast(`Check-out ${r.guestName} (${r.kavling}) selesai dicatat.`);
  };

  const handleCancelReservation = (r: Reservation) => {
    setReservations((prev) =>
      prev.map((item) => {
        if (item.id !== r.id) return item;
        return {
          ...item,
          status: 'Dibatalkan',
          timeline: [
            {
              id: `tl-${Date.now()}`,
              time: '16 Jun 2026 · Baru saja',
              title: 'Reservasi dibatalkan',
              detail: 'Dibatalkan melalui panel admin',
              actor: 'Adi Pratama',
            },
            ...item.timeline,
          ],
        };
      })
    );
    setSelectedDetailId(null);
    appendAudit(
      'Adi Pratama',
      'Batalkan reservasi',
      r.bookingCode,
      `${r.status} → Dibatalkan`,
      'Dibatalkan dari admin'
    );
    showToast(`Reservasi ${r.bookingCode} (${r.guestName}) telah dibatalkan.`);
  };

  const handleCreateAdminReservation = (payload: {
    guestName: string;
    guestPhone: string;
    guestCount: number;
    kavlingId: string;
    packageName: string;
    checkInDate: string;
    checkOutDate: string;
    paidAmount: number;
    totalAmount?: number;
    addOn?: string;
    paymentMethod?: string;
    ktpNumber?: string;
    notes: string;
  }) => {
    const kav =
      kavlings.find((k) => k.id === payload.kavlingId) || kavlings[0];
    const pkg =
      packages.find((p) => p.name === payload.packageName) || packages[0];
    const nights = calcNights(payload.checkInDate, payload.checkOutDate);
    const totalAmount =
      payload.totalAmount ??
      Math.max(250000, (kav.pricePerNight + pkg.pricePerNight) * nights);
    const nextCodeNum = 34 + reservations.length - 10;
    const bookingCode = `LP-2406-0${nextCodeNum}`;
    const qrisCode = String(123);
    const isLunas = payload.paidAmount >= totalAmount;

    const newRes: Reservation = {
      id: `res-${Date.now()}`,
      bookingCode,
      qrisCode,
      guestName: payload.guestName,
      guestPhone: payload.guestPhone,
      guestCount: payload.guestCount,
      kavling: kav.name,
      spotArea: `${kav.lahan} · ${kav.spot}`,
      packageName: pkg.name,
      addOn: payload.addOn || undefined,
      checkInDate: payload.checkInDate,
      checkOutDate: payload.checkOutDate,
      totalAmount,
      paidAmount: payload.paidAmount,
      status: payload.paidAmount === 0 ? 'Belum bayar' : 'Terkonfirmasi',
      paymentStatus:
        payload.paidAmount === 0
          ? 'Belum bayar'
          : isLunas
          ? 'Lunas'
          : 'DP 50%',
      source: 'Front Office',
      paymentMethod:
        payload.paymentMethod ||
        (payload.paidAmount > 0 ? 'Kasir Front Office' : undefined),
      submittedAt: '16 Jun 2026 · Baru saja',
      notes: payload.notes || undefined,
      timeline: [
        {
          id: `tl-${Date.now()}`,
          time: '16 Jun 2026 · Baru saja',
          title: 'Reservasi baru dibuat',
          detail: `${kav.name} · ${pkg.name}${
            payload.addOn ? ` · ${payload.addOn}` : ''
          }`,
          actor: 'Adi Pratama',
        },
      ],
    };

    setReservations((prev) => [newRes, ...prev]);
    if (payload.paidAmount > 0) {
      const isQris = (payload.paymentMethod || '')
        .toLowerCase()
        .includes('qris');
      setCashierShift((prev) => ({
        ...prev,
        transactions: [
          ...prev.transactions,
          {
            id: `trx-${Date.now()}`,
            bookingCode,
            guestName: payload.guestName,
            time: '12:15',
            method: isQris ? 'qris_transfer' : 'cash',
            amount: payload.paidAmount,
            discount: 0,
          },
        ],
      }));
    }
    setNewModalOpen(false);
    setReservasiFilters([]);
    showToast(`Reservasi ${bookingCode} (${payload.guestName}) ditambahkan.`);
  };

  const handleSyncPublicBooking = (
    draft: PublicDraftOrder,
    state: PublicPaymentStatus,
    proofFile: string | null
  ) => {
    const kav =
      kavlings.find((k) => k.id === draft.kavlingId) || kavlings[0];
    const pkg =
      packages.find((p) => p.id === draft.packageId) || packages[0];
    const addOnLabels = draft.addOnIds
      .map((id) => {
        if (id.startsWith('fac-')) {
          const fid = id.slice(4);
          return facilities.find((f) => f.id === fid)?.name;
        }
        return (
          equipment.find((eq) => (eq.addonId || eq.id) === id)?.name ||
          ADDON_OPTIONS.find((a) => a.id === id)?.label
        );
      })
      .filter(Boolean)
      .join(', ');

    const mappedStatus: Reservation['status'] =
      state === 'waiting_verification'
        ? 'Perlu verifikasi'
        : state === 'paid'
        ? 'Terkonfirmasi'
        : state === 'expired'
        ? 'Dibatalkan'
        : 'Belum bayar';

    const mappedPayStatus: Reservation['paymentStatus'] =
      state === 'waiting_verification' || state === 'paid'
        ? draft.payNowAmount >= draft.totalAmount
          ? 'Lunas'
          : 'DP 50%'
        : 'Belum bayar';

    const paidAmt =
      state === 'waiting_verification' || state === 'paid'
        ? draft.payNowAmount
        : 0;

    setReservations((prev) => {
      const idx = prev.findIndex((r) => r.bookingCode === draft.bookingCode);
      const timelineTitle =
        state === 'waiting_verification'
          ? 'Bukti transfer diunggah dari situs publik'
          : state === 'paid'
          ? 'Pembayaran DP QRIS terverifikasi'
          : state === 'expired'
          ? 'Batas waktu pembayaran QRIS kedaluwarsa'
          : 'Reservasi publik dibuat';

      if (idx >= 0) {
        return prev.map((item) =>
          item.bookingCode === draft.bookingCode
            ? {
                ...item,
                guestName: draft.guestName,
                guestPhone: draft.guestPhone,
                guestCount: draft.guestCount,
                kavling: kav.name,
                spotArea: `${kav.lahan} · ${kav.spot}`,
                packageName: pkg.name,
                addOn: addOnLabels || undefined,
                checkInDate: draft.checkInDate,
                checkOutDate: draft.checkOutDate,
                totalAmount: draft.totalAmount,
                paidAmount: paidAmt,
                status: mappedStatus,
                paymentStatus: mappedPayStatus,
                paymentProofFile: proofFile || item.paymentProofFile,
                paymentMethod:
                  state === 'waiting_verification'
                    ? 'QRIS · Bukti diunggah'
                    : state === 'paid'
                    ? 'QRIS · Terverifikasi'
                    : item.paymentMethod,
                notes: draft.notes || undefined,
                timeline: [
                  {
                    id: `tl-pub-${Date.now()}`,
                    time: '16 Jun 2026 · Baru saja',
                    title: timelineTitle,
                    detail: `${kav.name} · ${formatRupiahNoSpace(
                      paidAmt || draft.payNowAmount
                    )}`,
                    actor: 'Situs Publik',
                  },
                  ...item.timeline,
                ],
              }
            : item
        );
      }

      const created: Reservation = {
        id: `res-pub-${Date.now()}`,
        bookingCode: draft.bookingCode,
        qrisCode: String(draft.uniqueCode),
        guestName: draft.guestName,
        guestPhone: draft.guestPhone,
        guestCount: draft.guestCount,
        kavling: kav.name,
        spotArea: `${kav.lahan} · ${kav.spot}`,
        packageName: pkg.name,
        addOn: addOnLabels || undefined,
        checkInDate: draft.checkInDate,
        checkOutDate: draft.checkOutDate,
        totalAmount: draft.totalAmount,
        paidAmount: paidAmt,
        status: mappedStatus,
        paymentStatus: mappedPayStatus,
        source: 'Public',
        paymentMethod:
          state === 'waiting_verification'
            ? 'QRIS · Bukti diunggah'
            : state === 'paid'
            ? 'QRIS · Terverifikasi'
            : undefined,
        paymentProofFile: proofFile || undefined,
        submittedAt: '16 Jun 2026 · Baru saja',
        notes: draft.notes || undefined,
        timeline: [
          {
            id: `tl-pub-${Date.now()}`,
            time: '16 Jun 2026 · Baru saja',
            title: timelineTitle,
            detail: `${kav.name} · ${pkg.name}`,
            actor: 'Situs Publik',
          },
        ],
      };

      return [created, ...prev];
    });
  };

  // Handlers Verifikasi Pembayaran (Prompt 16 + Follow-up #1)
  const handleAcceptVerificationCase = (c: PaymentVerificationCase) => {
    setVerificationCases((prev) =>
      prev.map((item) =>
        item.id === c.id ? { ...item, status: 'Diterima' } : item
      )
    );
    setVerificationHistory((prev) => [
      {
        id: `vh-${Date.now()}`,
        time: '16 Jun · Baru saja',
        bookingCode: c.bookingCode,
        guestName: c.guestName,
        amount: c.proofAmount,
        result: 'Diterima',
        officer: 'Rina Kartika',
      },
      ...prev,
    ]);

    // Update reservasi terkait: HANYA set paidAmount = proofAmount, paymentStatus tetap DP 50% jika < totalBill
    setReservations((prev) =>
      prev.map((r) => {
        if (r.bookingCode !== c.bookingCode) return r;
        const isLunas = c.proofAmount >= r.totalAmount;
        return {
          ...r,
          status: 'Terkonfirmasi',
          paidAmount: c.proofAmount,
          paymentStatus: isLunas ? 'Lunas' : 'DP 50%',
          paymentMethod: 'QRIS · Terverifikasi Finance',
          timeline: [
            {
              id: `tl-ver-${Date.now()}`,
              time: '16 Jun 2026 · Baru saja',
              title: 'Bukti pembayaran diverifikasi Finance',
              detail: `${formatRupiahNoSpace(c.proofAmount)} (${
                isLunas ? 'Lunas' : 'DP 50%'
              })`,
              actor: 'Rina Kartika',
            },
            ...r.timeline,
          ],
        };
      })
    );
    appendAudit(
      'Rina Kartika',
      'Terima pembayaran',
      c.bookingCode,
      'Perlu verifikasi → Terkonfirmasi',
      'Bukti cocok'
    );
    showToast(
      `Pembayaran ${c.guestName} diterima. E-tiket dikirim via WhatsApp & email.`
    );
  };

  const handleRejectVerificationCase = (
    c: PaymentVerificationCase,
    reason: string,
    notes: string
  ) => {
    setVerificationCases((prev) =>
      prev.map((item) =>
        item.id === c.id ? { ...item, status: 'Ditolak' } : item
      )
    );
    setVerificationHistory((prev) => [
      {
        id: `vh-${Date.now()}`,
        time: '16 Jun · Baru saja',
        bookingCode: c.bookingCode,
        guestName: c.guestName,
        amount: c.proofAmount,
        result: 'Ditolak',
        officer: 'Rina Kartika',
      },
      ...prev,
    ]);
    appendAudit(
      'Rina Kartika',
      'Tolak bukti bayar',
      c.bookingCode,
      'Menunggu verifikasi → Ditolak',
      `${reason}${notes ? ` (${notes})` : ''}`
    );
    showToast('Bukti pembayaran ditolak.');
  };

  // Handlers Refund (Finance)
  const handleApproveFirstRefund = (id: string) => {
    const target = refundQueue.find((r) => r.id === id);
    if (!target) return;
    const needsSecond = target.amount > 1000000;
    setRefundQueue((prev) =>
      prev.map((rf) =>
        rf.id === id
          ? {
              ...rf,
              status: needsSecond ? 'Butuh approval 2' : 'Disetujui',
              requiresSecond: needsSecond,
              approvalTimeline: [
                {
                  id: `ap-${Date.now()}`,
                  actor: 'Rina Kartika',
                  role: 'Finance',
                  time: '16 Jun 2026 · Baru saja',
                  action: needsSecond
                    ? 'Memberikan approval 1. Diteruskan ke approver kedua (nominal > Rp1.000.000).'
                    : 'Menyetujui pengajuan refund. Siap untuk transfer manual.',
                },
                ...rf.approvalTimeline,
              ],
            }
          : rf
      )
    );
    appendAudit(
      'Rina Kartika',
      needsSecond ? 'Approval 1 refund' : 'Setujui refund',
      id,
      `Perlu ditinjau → ${needsSecond ? 'Butuh approval 2' : 'Disetujui'}`,
      target.policy
    );
    showToast(
      needsSecond
        ? `${target.id} mendapat approval 1 dan menunggu approval 2.`
        : `${target.id} disetujui dan siap untuk pencatatan transfer manual.`
    );
  };

  const handleApproveSecondRefund = (id: string) => {
    setRefundQueue((prev) =>
      prev.map((rf) =>
        rf.id === id
          ? {
              ...rf,
              status: 'Disetujui',
              approvalTimeline: [
                {
                  id: `ap-${Date.now()}`,
                  actor: 'Hendra Wijaya',
                  role: 'Finance Lead',
                  time: '16 Jun 2026 · Baru saja',
                  action: 'Memberikan approval 2. Siap untuk transfer manual.',
                },
                ...rf.approvalTimeline,
              ],
            }
          : rf
      )
    );
    showToast(`Approval 2 dicatat untuk ${id}. Siap ditransfer.`);
  };

  const handleRequestMoreDataRefund = (id: string) => {
    setRefundQueue((prev) =>
      prev.map((rf) =>
        rf.id === id
          ? {
              ...rf,
              status: 'Menunggu data',
              approvalTimeline: [
                {
                  id: `ap-${Date.now()}`,
                  actor: 'Rina Kartika',
                  role: 'Finance',
                  time: '16 Jun 2026 · Baru saja',
                  action:
                    'Meminta kelengkapan data rekening atau surat kuasa dari tamu.',
                },
                ...rf.approvalTimeline,
              ],
            }
          : rf
      )
    );
    showToast(`Permintaan data tambahan dikirim untuk ${id}.`);
  };

  const handleMarkDataCompleteRefund = (id: string) => {
    setRefundQueue((prev) =>
      prev.map((rf) =>
        rf.id === id
          ? {
              ...rf,
              status: 'Perlu ditinjau',
              bankChanged: false,
              approvalTimeline: [
                {
                  id: `ap-${Date.now()}`,
                  actor: 'Rina Kartika',
                  role: 'Finance',
                  time: '16 Jun 2026 · Baru saja',
                  action:
                    'Dokumen tambahan diterima dan ditandai lengkap untuk ditinjau.',
                },
                ...rf.approvalTimeline,
              ],
            }
          : rf
      )
    );
    showToast(`Data tambahan ${id} ditandai lengkap.`);
  };

  const handleRejectRefund = (id: string) => {
    setRefundQueue((prev) =>
      prev.map((rf) =>
        rf.id === id
          ? {
              ...rf,
              status: 'Ditolak',
              approvalTimeline: [
                {
                  id: `ap-${Date.now()}`,
                  actor: 'Rina Kartika',
                  role: 'Finance',
                  time: '16 Jun 2026 · Baru saja',
                  action: 'Menolak pengajuan refund.',
                },
                ...rf.approvalTimeline,
              ],
            }
          : rf
      )
    );
    showToast(`Pengajuan refund ${id} ditolak.`);
  };

  const handleRecordTransferRefund = (
    id: string,
    payload: { transferDate: string; transferRef: string; proofFile: string }
  ) => {
    setRefundQueue((prev) =>
      prev.map((rf) =>
        rf.id === id
          ? {
              ...rf,
              status: 'Sudah ditransfer',
              transferDate: payload.transferDate,
              transferRef: payload.transferRef,
              transferProofFile: payload.proofFile,
              approvalTimeline: [
                {
                  id: `ap-${Date.now()}`,
                  actor: 'Rina Kartika',
                  role: 'Finance',
                  time: '16 Jun 2026 · Baru saja',
                  action: `Mencatat transfer manual ${payload.transferRef} (${payload.proofFile}).`,
                },
                ...rf.approvalTimeline,
              ],
            }
          : rf
      )
    );
    showToast(`Bukti transfer ${id} berhasil dicatat.`);
  };

  const handleMarkDoneRefund = (id: string) => {
    setRefundQueue((prev) =>
      prev.map((rf) =>
        rf.id === id
          ? {
              ...rf,
              status: 'Selesai',
              approvalTimeline: [
                {
                  id: `ap-${Date.now()}`,
                  actor: 'Rina Kartika',
                  role: 'Finance',
                  time: '16 Jun 2026 · Baru saja',
                  action: 'Menutup kasus refund dengan status selesai.',
                },
                ...rf.approvalTimeline,
              ],
            }
          : rf
      )
    );
    showToast(`Kasus refund ${id} ditandai selesai.`);
  };

  const handleExportRefundCsv = () => {
    const header = [
      'ID Refund',
      'Kode Booking',
      'Nama Tamu',
      'Nominal',
      'Alasan',
      'Kebijakan',
      'Status',
      'SLA',
      'Bank Tujuan',
    ];
    const rows = refundQueue.map((r) => [
      r.id,
      r.bookingCode,
      r.guestName,
      String(r.amount),
      r.reason,
      r.policy,
      r.status,
      r.slaDate,
      r.bankAccountMasked,
    ]);
    const csv = [header, ...rows]
      .map((line) =>
        line.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'antrean-refund-voss.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Daftar antrean refund diekspor ke CSV.');
  };

  if (mode === 'public') {
    return (
      <>
        <PublicBookingView
          reservations={reservations}
          kavlings={kavlings}
          packages={packages}
          lahans={lahans}
          spots={spots}
          facilities={facilities}
          equipment={equipment}
          kavlingDateStatuses={kavlingDateStatuses}
          taxSettings={pricingTaxSettings}
          appearance={appearanceSettings}
          navLabels={navLabels}
          onBackToAdmin={() => setMode('admin')}
          onSyncPublicBooking={handleSyncPublicBooking}
          onNotifyToast={showToast}
        />
        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0F244D] text-white text-xs font-medium shadow-[0_6px_18px_rgba(12,34,88,0.2)]"
          >
            <CheckCircle2
              className="w-4 h-4 text-[#67E8F9] shrink-0"
              strokeWidth={1.8}
            />
            <span>{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F4F8FD] text-[#0F1E3D]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        activeScreen={screen}
        onSelectScreen={(s) => {
          setScreen(s);
          if (s === 'reservasi') {
            setReservasiFilters([]);
          }
        }}
        onOpenPublicMode={() => setMode('public')}
        verifyBadgeCount={verifyBadgeCount}
        refundBadgeCount={refundBadgeCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        navLabels={navLabels}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          activeScreen={screen}
          notifications={notifications}
          navLabels={navLabels}
          printerConnected={printerConnected}
          onTogglePrinterConnection={() => setPrinterModalOpen(true)}
          onMarkAllRead={() =>
            setNotifications((prev) =>
              prev.map((n) => ({ ...n, unread: false }))
            )
          }
          onSelectNotification={(n) => {
            setScreen(n.targetScreen);
            if (n.bookingCode) {
              const target = reservations.find(
                (r) => r.bookingCode === n.bookingCode
              );
              if (target) setSelectedDetailId(target.id);
            }
          }}
          onNavigateScreen={(s) => setScreen(s)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-5 sm:p-6 max-w-[1600px] w-full mx-auto">
          {/* GRUP OPERASIONAL */}
          {screen === 'dashboard' && (
            <DashboardView
              reservations={reservations}
              refundQueue={refundQueue}
              onNavigateScreen={(s) => {
                setScreen(s);
                if (s === 'reservasi') setReservasiFilters([]);
              }}
              onOpenPendingPaymentFilter={() => {
                setReservasiFilters(['pending_payment']);
                setScreen('reservasi');
              }}
              onOpenVerifyFilter={() => {
                setReservasiFilters(['Perlu verifikasi']);
                setScreen('reservasi');
              }}
              onSelectReservation={(r) => setSelectedDetailId(r.id)}
            />
          )}

          {screen === 'reservasi' && (
            <ReservasiView
              reservations={reservations}
              kavlings={kavlings}
              kavlingDateStatuses={kavlingDateStatuses}
              navLabels={navLabels}
              selectedStatusFilters={reservasiFilters}
              onChangeStatusFilters={setReservasiFilters}
              cashierShift={cashierShift}
              onUpdateOpeningCash={(amount) =>
                setCashierShift((prev) => ({ ...prev, openingCash: amount }))
              }
              onPrintZReport={() => {
                const totalTrx = cashierShift.transactions.length;
                const totalAmt = cashierShift.transactions.reduce(
                  (sum, t) => sum + t.amount,
                  0
                );
                setCashierShift((prev) => ({
                  ...prev,
                  openingCash: 0,
                  cashOut: 0,
                  transactions: [],
                  zReportCountToday: prev.zReportCountToday + 1,
                  lastZClosedAt: '16 Jun 2026 · Baru saja',
                }));
                appendAudit(
                  'Adi Pratama',
                  'Cetak Z-Report & tutup shift',
                  'Kasir Cikole',
                  `${totalTrx} trx (${formatRupiahNoSpace(totalAmt)}) → 0`,
                  'Penutupan kasir (Z-Report)'
                );
              }}
              onToast={showToast}
              onOpenNewModal={() => setNewModalOpen(true)}
              onOpenDetail={(r) => setSelectedDetailId(r.id)}
              onAcceptPayment={handleAcceptPayment}
              onRemindPayment={handleRemindPayment}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onSendWhatsApp={(r) =>
                showToast(
                  `E-tiket ${r.bookingCode} dikirim ke WhatsApp ${r.guestName}.`
                )
              }
              onOpenTicket={(r) => setTicketTarget(r)}
              onRequestCancel={(r) => setSelectedDetailId(r.id)}
            />
          )}

          {screen === 'scan_qr' && (
            <ScanQrView
              reservations={reservations}
              waitingCount={waitingCheckInCount}
              recentActivities={scanActivities}
              onConfirmCheckIn={handleCheckIn}
              onAcceptPaymentAndCheckIn={handleAcceptPaymentAndCheckIn}
              onNavigateToReservasi={() => setScreen('reservasi')}
            />
          )}

          {(screen === 'kasir' || screen === 'stok') && (
            <ComingSoonView
              screen={screen}
              onNavigateScreen={(s) => setScreen(s)}
            />
          )}

          {/* GRUP MASTER CAMP */}
          {screen === 'lahan' && (
            <LahanView
              lahans={lahans}
              spots={spots}
              kavlings={kavlings}
              navLabels={navLabels}
              onSaveLahan={(item, isNew) => {
                setLahans((prev) =>
                  isNew
                    ? [...prev, item]
                    : prev.map((l) => (l.id === item.id ? item : l))
                );
                showToast(
                  isNew
                    ? 'Lahan baru disimpan.'
                    : `Lahan ${item.name} disimpan.`
                );
              }}
              onToggleLahanStatus={(id) => {
                const target = lahans.find((l) => l.id === id);
                if (!target) return;
                const nextStatus =
                  target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
                setLahans((prev) =>
                  prev.map((l) =>
                    l.id === id ? { ...l, status: nextStatus } : l
                  )
                );
                showToast(
                  `Status ${target.name} diubah menjadi ${nextStatus}.`
                );
              }}
              onOpenKavling={() => setScreen('kavling')}
            />
          )}

          {screen === 'spot' && (
            <SpotView
              spots={spots}
              lahans={lahans}
              kavlings={kavlings}
              navLabels={navLabels}
              onSaveSpot={(item, isNew) => {
                setSpots((prev) =>
                  isNew
                    ? [...prev, item]
                    : prev.map((s) => (s.id === item.id ? item : s))
                );
                showToast(
                  isNew ? 'Spot baru disimpan.' : `Spot ${item.name} disimpan.`
                );
              }}
              onToggleSpotStatus={(id) => {
                const target = spots.find((s) => s.id === id);
                if (!target) return;
                const nextStatus =
                  target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
                setSpots((prev) =>
                  prev.map((s) =>
                    s.id === id ? { ...s, status: nextStatus } : s
                  )
                );
                showToast(
                  `Status ${target.name} diubah menjadi ${nextStatus}.`
                );
              }}
            />
          )}

          {screen === 'kavling' && (
            <KavlingView
              kavlings={kavlings}
              spots={spots}
              facilities={facilities}
              calendarDays={calendarDays}
              taxSettings={pricingTaxSettings}
              kavlingDateStatuses={kavlingDateStatuses}
              navLabels={navLabels}
              onSaveKavling={(item, isNew) => {
                setKavlings((prev) =>
                  isNew
                    ? [...prev, item]
                    : prev.map((k) => (k.id === item.id ? item : k))
                );
                showToast(
                  isNew
                    ? 'Kavling baru disimpan.'
                    : `Kavling & tarif ${item.name} disimpan.`
                );
              }}
              onToggleKavlingActive={(id) => {
                const target = kavlings.find((k) => k.id === id);
                if (!target) return;
                const nextActive = target.active === false;
                setKavlings((prev) =>
                  prev.map((k) =>
                    k.id === id ? { ...k, active: nextActive } : k
                  )
                );
                showToast(
                  `Status ${target.name} diubah menjadi ${
                    nextActive ? 'Aktif' : 'Nonaktif'
                  }.`
                );
              }}
              onSaveCalendarDay={(dayInfo) => {
                setCalendarDays((prev) =>
                  prev.map((d) => (d.day === dayInfo.day ? dayInfo : d))
                );
                showToast(`Harga tanggal ${dayInfo.day} Juni 2026 disimpan.`);
              }}
              onSaveKavlingDateStatus={(kavId, isoDate, entry) => {
                const key = `${kavId}:${isoDate}`;
                setKavlingDateStatuses((prev) => {
                  const next = { ...prev };
                  if (entry.status === 'Tersedia') {
                    delete next[key];
                  } else {
                    next[key] = entry;
                  }
                  return next;
                });
                const kavName = kavlings.find((k) => k.id === kavId)?.name || kavId;
                showToast(
                  entry.status === 'Tersedia'
                    ? `${kavName} tanggal ${isoDate} kembali tersedia.`
                    : `${kavName} tanggal ${isoDate} ditandai ${entry.status}.`
                );
              }}
              onSaveTaxSettings={(next) => {
                setPricingTaxSettings(next);
                showToast('Pengaturan pajak weekday/weekend disimpan.');
              }}
              onApplyTaxToAllKavlings={(next) => {
                setPricingTaxSettings(next);
                setKavlings((prev) =>
                  prev.map((k) => ({
                    ...k,
                    taxPct: next.weekdayTaxMode === 'Persen' ? next.weekdayTaxValue : k.taxPct,
                    weekdayTaxMode: next.weekdayTaxMode,
                    weekdayTaxValue: next.weekdayTaxValue,
                    weekendTaxMode: next.weekendTaxMode,
                    weekendTaxValue: next.weekendTaxValue,
                    taxIncluded: next.taxIncluded,
                  }))
                );
                showToast('Pajak weekday & weekend diterapkan ke semua kavling.');
              }}
            />
          )}

          {screen === 'paket' && (
            <PaketView
              packages={packages}
              spots={spots}
              facilities={facilities}
              taxSettings={pricingTaxSettings}
              navLabels={navLabels}
              onSavePackage={(item, isNew) => {
                setPackages((prev) =>
                  isNew
                    ? [...prev, item]
                    : prev.map((p) => (p.id === item.id ? item : p))
                );
                showToast(`Paket & tarif ${item.name} disimpan.`);
              }}
              onTogglePackagePublic={(id: string) => {
                const target = packages.find((p) => p.id === id);
                if (!target) return;
                const nextShow = target.showPublic === false;
                setPackages((prev) =>
                  prev.map((p) =>
                    p.id === id ? { ...p, showPublic: nextShow } : p
                  )
                );
                showToast(
                  `Paket ${target.name} ${
                    nextShow ? 'ditampilkan' : 'disembunyikan'
                  } di halaman publik.`
                );
              }}
              onSaveTaxSettings={(next) => {
                setPricingTaxSettings(next);
                showToast('Pengaturan pajak paket disimpan.');
              }}
              onApplyTaxToAllPackages={(next) => {
                setPricingTaxSettings(next);
                setPackages((prev) =>
                  prev.map((p) => ({
                    ...p,
                    taxPct: next.weekdayTaxMode === 'Persen' ? next.weekdayTaxValue : p.taxPct,
                    weekdayTaxMode: next.weekdayTaxMode,
                    weekdayTaxValue: next.weekdayTaxValue,
                    weekendTaxMode: next.weekendTaxMode,
                    weekendTaxValue: next.weekendTaxValue,
                    taxIncluded: next.taxIncluded,
                  }))
                );
                showToast('Pajak weekday & weekend diterapkan ke semua paket.');
              }}
            />
          )}

          {screen === 'fasilitas' && (
            <FasilitasView
              facilities={facilities}
              equipment={equipment}
              facilityCategories={facilityCategories}
              taxSettings={pricingTaxSettings}
              navLabels={navLabels}
              onSaveFacilityCategories={(cats) => {
                setFacilityCategories(cats);
                showToast('Daftar kategori jenis fasilitas diperbarui.');
              }}
              onSaveFacilityOrEquipment={(payload) => {
                if (payload.kind === 'Fasilitas kavling') {
                  if (payload.editId) {
                    setFacilities((prev) =>
                      prev.map((f) =>
                        f.id === payload.editId
                          ? {
                              ...f,
                              name: payload.name,
                              category: payload.category || f.category,
                              isRentable: payload.isRentable,
                              stock: payload.stock,
                              usedInCount: payload.stock,
                              weekdayPrice: payload.weekdayPrice,
                              weekendPrice: payload.weekendPrice,
                              unitLabel: payload.unitLabel,
                              weekdayTaxMode: payload.weekdayTaxMode,
                              weekdayTaxValue: payload.weekdayTaxValue,
                              weekendTaxMode: payload.weekendTaxMode,
                              weekendTaxValue: payload.weekendTaxValue,
                              taxIncluded: payload.taxIncluded,
                              description: payload.description,
                            }
                          : f
                      )
                    );
                    showToast(`Fasilitas ${payload.name} diperbarui.`);
                  } else {
                    setFacilities((prev) => [
                      ...prev,
                      {
                        id: `fac-${Date.now()}`,
                        name: payload.name,
                        category: payload.category || facilityCategories[0] || 'Fasilitas area',
                        usedInCount: payload.stock,
                        isRentable: payload.isRentable,
                        stock: payload.stock,
                        weekdayPrice: payload.weekdayPrice,
                        weekendPrice: payload.weekendPrice,
                        unitLabel: payload.unitLabel,
                        weekdayTaxMode: payload.weekdayTaxMode,
                        weekdayTaxValue: payload.weekdayTaxValue,
                        weekendTaxMode: payload.weekendTaxMode,
                        weekendTaxValue: payload.weekendTaxValue,
                        taxIncluded: payload.taxIncluded,
                        description: payload.description,
                        status: 'Aktif',
                      },
                    ]);
                    showToast('Fasilitas baru disimpan.');
                  }
                } else {
                  const eqType =
                    payload.category ||
                    (payload.kind === 'Tenda' ? 'Tenda & Akomodasi' : 'Alat sewa');
                  const priceLabel =
                    payload.weekdayPrice > 0
                      ? `${formatRupiahNoSpace(payload.weekdayPrice)}/${payload.unitLabel}`
                      : '—';
                  if (payload.editId) {
                    setEquipment((prev) =>
                      prev.map((eq) =>
                        eq.id === payload.editId
                          ? {
                              ...eq,
                              name: payload.name,
                              type: eqType,
                              stock: payload.stock,
                              priceLabel,
                              weekdayPrice: payload.weekdayPrice,
                              weekendPrice: payload.weekendPrice,
                              unitLabel: payload.unitLabel,
                              taxPct:
                                payload.weekdayTaxMode === 'Persen'
                                  ? payload.weekdayTaxValue
                                  : eq.taxPct,
                              weekdayTaxMode: payload.weekdayTaxMode,
                              weekdayTaxValue: payload.weekdayTaxValue,
                              weekendTaxMode: payload.weekendTaxMode,
                              weekendTaxValue: payload.weekendTaxValue,
                              taxIncluded: payload.taxIncluded,
                              description: payload.description,
                            }
                          : eq
                      )
                    );
                    showToast(`Tarif & pajak ${payload.name} disimpan.`);
                  } else {
                    setEquipment((prev) => [
                      ...prev,
                      {
                        id: `eq-${Date.now()}`,
                        name: payload.name,
                        type: eqType,
                        stock: payload.stock,
                        priceLabel,
                        weekdayPrice: payload.weekdayPrice,
                        weekendPrice: payload.weekendPrice,
                        unitLabel: payload.unitLabel,
                        taxPct:
                          payload.weekdayTaxMode === 'Persen' ? payload.weekdayTaxValue : 0,
                        weekdayTaxMode: payload.weekdayTaxMode,
                        weekdayTaxValue: payload.weekdayTaxValue,
                        weekendTaxMode: payload.weekendTaxMode,
                        weekendTaxValue: payload.weekendTaxValue,
                        taxIncluded: payload.taxIncluded,
                        isOptionalPublic: !eqType.toLowerCase().includes('tenda'),
                        description: payload.description,
                        status: 'Aktif',
                      },
                    ]);
                    showToast('Alat sewa & tarif baru disimpan.');
                  }
                }
              }}
              onToggleFacilityStatus={(id) => {
                const target = facilities.find((f) => f.id === id);
                if (!target) return;
                const next = target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
                setFacilities((prev) =>
                  prev.map((f) => (f.id === id ? { ...f, status: next } : f))
                );
                showToast(`Status ${target.name} diubah menjadi ${next}.`);
              }}
              onToggleEquipmentStatus={(id) => {
                const target = equipment.find((e) => e.id === id);
                if (!target) return;
                const next = target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
                setEquipment((prev) =>
                  prev.map((e) => (e.id === id ? { ...e, status: next } : e))
                );
                showToast(`Status ${target.name} diubah menjadi ${next}.`);
              }}
              onSaveTaxSettings={(next) => {
                setPricingTaxSettings(next);
                showToast('Pengaturan pajak fasilitas disimpan.');
              }}
              onApplyTaxToAllEquipment={(next) => {
                setPricingTaxSettings(next);
                setEquipment((prev) =>
                  prev.map((eq) => ({
                    ...eq,
                    taxPct: next.weekdayTaxMode === 'Persen' ? next.weekdayTaxValue : eq.taxPct,
                    weekdayTaxMode: next.weekdayTaxMode,
                    weekdayTaxValue: next.weekdayTaxValue,
                    weekendTaxMode: next.weekendTaxMode,
                    weekendTaxValue: next.weekendTaxValue,
                    taxIncluded: next.taxIncluded,
                  }))
                );
                setFacilities((prev) =>
                  prev.map((f) =>
                    f.isRentable
                      ? {
                          ...f,
                          weekdayTaxMode: next.weekdayTaxMode,
                          weekdayTaxValue: next.weekdayTaxValue,
                          weekendTaxMode: next.weekendTaxMode,
                          weekendTaxValue: next.weekendTaxValue,
                          taxIncluded: next.taxIncluded,
                        }
                      : f
                  )
                );
                showToast('Pajak weekday & weekend diterapkan ke semua fasilitas & alat.');
              }}
            />
          )}

          {screen === 'voucher' && (
            <VoucherView
              vouchers={vouchers}
              navLabels={navLabels}
              onSaveVoucher={(item) => {
                setVouchers((prev) => [item, ...prev]);
                showToast(`Voucher ${item.code} disimpan.`);
              }}
              onToggleVoucherStatus={(id: string) => {
                const target = vouchers.find((v) => v.id === id);
                if (!target) return;
                const nextStatus =
                  target.status === 'Aktif' ? 'Kedaluwarsa' : 'Aktif';
                setVouchers((prev) =>
                  prev.map((v) =>
                    v.id === id ? { ...v, status: nextStatus } : v
                  )
                );
                showToast(
                  `Voucher ${target.code} diubah menjadi ${nextStatus}.`
                );
              }}
            />
          )}

          {/* GRUP KEUANGAN */}
          {screen === 'refund' && (
            <RefundView
              refundQueue={refundQueue}
              onApproveFirst={handleApproveFirstRefund}
              onApproveSecond={handleApproveSecondRefund}
              onRequestMoreData={handleRequestMoreDataRefund}
              onMarkDataComplete={handleMarkDataCompleteRefund}
              onRejectRefund={handleRejectRefund}
              onRecordTransfer={handleRecordTransferRefund}
              onMarkDone={handleMarkDoneRefund}
              onExportCsv={handleExportRefundCsv}
            />
          )}

          {screen === 'verifikasi' && (
            <VerifikasiPembayaranView
              cases={verificationCases}
              historyRows={verificationHistory}
              reconciliationRows={reconciliationRows}
              unmatchedEvents={unmatchedEvents}
              onAcceptCase={handleAcceptVerificationCase}
              onRejectCase={handleRejectVerificationCase}
              onRequestReupload={(c) =>
                showToast(
                  `Permintaan unggah ulang bukti dikirim ke ${c.guestName}.`
                )
              }
              onResolveUnmatched={(id, actionLabel) => {
                setUnmatchedEvents((prev) =>
                  prev.map((ev) =>
                    ev.id === id ? { ...ev, resolved: actionLabel } : ev
                  )
                );
                appendAudit(
                  'Rina Kartika',
                  actionLabel,
                  id,
                  'Unmatched → Selesai',
                  actionLabel
                );
                showToast(`Event ${id} ditandai: ${actionLabel}.`);
              }}
              onToast={showToast}
            />
          )}

          {screen === 'laporan' && (
            <LaporanView reservations={reservations} onToast={showToast} />
          )}

          {/* GRUP LAINNYA */}
          {screen === 'pelanggan' && (
            <PelangganView reservations={reservations} />
          )}

          {screen === 'audit_log' && <AuditLogView logs={auditLogs} />}

          {screen === 'alur_booking' && (
            <AlurBookingView
              configs={bookingFlowConfigs}
              onChangeChannelSteps={(channel, nextSteps) => {
                setBookingFlowConfigs((prev) => ({
                  ...prev,
                  [channel]: {
                    ...prev[channel],
                    steps: nextSteps,
                  },
                }));
              }}
              onSaveNewVersion={(channel) => {
                const current = bookingFlowConfigs[channel];
                const nextVer = current.version + 1;
                setBookingFlowConfigs((prev) => ({
                  ...prev,
                  [channel]: {
                    ...prev[channel],
                    version: nextVer,
                    status: 'Draf',
                  },
                }));
                appendAudit(
                  'Adi Pratama',
                  'Buat versi alur booking',
                  current.templateCode,
                  `Versi ${current.version} → Versi ${nextVer} (Draf)`,
                  `Simpan perubahan channel ${
                    channel === 'online' ? 'Online' : 'Admin / Front Office'
                  }`
                );
                showToast(`Versi ${nextVer} dibuat (draf).`);
              }}
              onToast={showToast}
            />
          )}

          {/* GRUP PENGATURAN */}
          {screen === 'pengaturan_toko' && (
            <PengaturanTokoView
              settings={storeSettings}
              onSave={setStoreSettings}
              onToast={showToast}
            />
          )}

          {screen === 'pengaturan_reservasi' && (
            <PengaturanReservasiView
              settings={reservationSettings}
              onSave={setReservationSettings}
              onToast={showToast}
            />
          )}

          {screen === 'pengaturan_pembayaran' && (
            <PengaturanPembayaranView
              settings={paymentSettings}
              onSave={setPaymentSettings}
              onToast={showToast}
            />
          )}

          {screen === 'pengaturan_notifikasi' && (
            <PengaturanNotifikasiView
              settings={notificationSettings}
              onSave={setNotificationSettings}
              onOpenTemplates={() => setScreen('template_pesan')}
              onToast={showToast}
            />
          )}

          {screen === 'template_pesan' && (
            <TemplatePesanView
              templates={messageTemplates}
              onSaveTemplate={(item, isNew) => {
                setMessageTemplates((prev) =>
                  isNew
                    ? [...prev, item]
                    : prev.map((t) => (t.id === item.id ? item : t))
                );
                showToast(`Template ${item.name} disimpan.`);
              }}
              onToast={showToast}
            />
          )}

          {screen === 'pengaturan_tampilan' && (
            <PengaturanTampilanView
              settings={appearanceSettings}
              onSave={setAppearanceSettings}
              onToast={showToast}
            />
          )}

          {screen === 'pengaturan_label' && (
            <PengaturanLabelView
              settings={navLabels}
              onSave={setNavLabels}
              onToast={showToast}
            />
          )}

          {screen === 'pengguna' && (
            <PenggunaView
              users={staffUsers}
              roles={roles}
              onInviteUser={(u) => {
                setStaffUsers((prev) => [...prev, u]);
                showToast('Undangan dikirim ke email staf.');
              }}
              onChangeUserRole={(id, role) => {
                setStaffUsers((prev) =>
                  prev.map((u) => (u.id === id ? { ...u, role } : u))
                );
                showToast(`Peran staf diperbarui menjadi ${role}.`);
              }}
              onToggleUserStatus={(id) => {
                const target = staffUsers.find((u) => u.id === id);
                if (!target) return;
                const next = target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
                setStaffUsers((prev) =>
                  prev.map((u) => (u.id === id ? { ...u, status: next } : u))
                );
                showToast(`Akun ${target.name} diubah menjadi ${next}.`);
              }}
            />
          )}

          {screen === 'peran_izin' && (
            <PeranIzinView
              roles={roles}
              onSaveRoleMatrix={(nextRoles, roleName) => {
                setRoles(nextRoles);
                showToast(`Izin peran ${roleName} disimpan.`);
              }}
              onAddRole={(name, copyFromId) => {
                const source = roles.find((r) => r.id === copyFromId);
                setRoles((prev) => [
                  ...prev,
                  {
                    id: `role-${Date.now()}`,
                    name,
                    userCount: 0,
                    permissions: source ? [...source.permissions] : [],
                  },
                ]);
                showToast('Peran baru disimpan.');
              }}
            />
          )}

          {screen === 'pengaturan_laporan' && (
            <PengaturanLaporanView
              settings={reportSettings}
              onSave={setReportSettings}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Drawer Detail Reservasi */}
      {selectedDetailReservation && (
        <DetailDrawer
          reservation={selectedDetailReservation}
          onClose={() => setSelectedDetailId(null)}
          onAcceptPayment={handleAcceptPayment}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
          onSendTicket={(r) => {
            showToast(
              `E-tiket ${r.bookingCode} dikirim ke WhatsApp ${r.guestName}.`
            );
          }}
          onConfirmCancel={handleCancelReservation}
        />
      )}

      {/* Modal Reservasi Baru */}
      {newModalOpen && (
        <NewReservationModal
          flowConfig={bookingFlowConfigs.admin}
          reservations={reservations}
          kavlings={kavlings}
          packages={packages}
          facilities={facilities}
          equipment={equipment}
          onClose={() => setNewModalOpen(false)}
          onSubmit={handleCreateAdminReservation}
        />
      )}

      {/* Modal E-Tiket */}
      {ticketTarget && (
        <TicketModal
          reservation={ticketTarget}
          onClose={() => setTicketTarget(null)}
          onSendWhatsApp={(r) => {
            showToast(
              `E-tiket ${r.bookingCode} dikirim ke WhatsApp ${r.guestName}.`
            );
            setTicketTarget(null);
          }}
        />
      )}

      {/* Modal Pemilihan Printer Termal */}
      {printerModalOpen && (
        <PrinterSelectionModal
          connectedPrinterId={connectedPrinterId}
          onSelectPrinter={(p: ThermalPrinterItem) => {
            setConnectedPrinterId(p.id);
            setPrinterConnected(true);
            setPrinterModalOpen(false);
            showToast(`Printer termal terhubung ke ${p.name}.`);
          }}
          onDisconnect={() => {
            setConnectedPrinterId(null);
            setPrinterConnected(false);
            showToast('Koneksi printer termal diputus.');
          }}
          onClose={() => setPrinterModalOpen(false)}
          onToast={showToast}
        />
      )}

      {/* Toast Navy #0F244D di kanan bawah */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0F244D] text-white text-xs font-medium shadow-[0_6px_18px_rgba(12,34,88,0.2)]"
        >
          <CheckCircle2
            className="w-4 h-4 text-[#67E8F9] shrink-0"
            strokeWidth={1.8}
          />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
