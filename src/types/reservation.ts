export type AppMode = 'admin' | 'public';

export type PublicScreen =
  | 'products'
  | 'product_detail'
  | 'booking'
  | 'payment'
  | 'eticket'
  | 'status';

export type AdminScreen =
  // Operasional
  | 'dashboard'
  | 'reservasi'
  | 'scan_qr'
  | 'kasir'
  | 'stok'
  // Master Camp
  | 'lahan'
  | 'spot'
  | 'kavling'
  | 'paket'
  | 'fasilitas'
  | 'voucher'
  // Keuangan
  | 'refund'
  | 'verifikasi'
  | 'laporan'
  // Lainnya
  | 'pelanggan'
  | 'audit_log'
  | 'alur_booking'
  // Pengaturan
  | 'pengaturan_reservasi'
  | 'pengaturan_tampilan'
  | 'pengaturan_label'
  | 'pengaturan_toko'
  | 'pengguna'
  | 'peran_izin'
  | 'template_pesan'
  | 'pengaturan_laporan'
  | 'pengaturan_pembayaran'
  | 'pengaturan_notifikasi';

export type ReservationStatus =
  | 'Perlu verifikasi'
  | 'Belum bayar'
  | 'Terkonfirmasi'
  | 'Check-in'
  | 'Check-out'
  | 'Dibatalkan';

export type PaymentStatusLabel = 'DP 50%' | 'Belum bayar' | 'Lunas';

export type TaxMode = 'Persen' | 'Nominal';

export interface ActivityEntry {
  id: string;
  time: string;
  title: string;
  detail: string;
  actor: string;
}

export interface Reservation {
  id: string;
  bookingCode: string;
  qrisCode: string;
  guestName: string;
  guestPhone: string;
  guestCount: number;
  kavling: string;
  spotArea: string;
  packageName: string;
  addOn?: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  totalAmount: number;
  paidAmount: number;
  status: ReservationStatus;
  paymentStatus: PaymentStatusLabel;
  source: 'Public' | 'Front Office';
  paymentMethod?: string;
  paymentProofFile?: string;
  submittedAt?: string;
  notes?: string;
  checkedInAt?: string;
  checkedOutAt?: string;
  timeline: ActivityEntry[];
}

export type RefundStatus =
  | 'Perlu ditinjau'
  | 'Butuh approval 2'
  | 'Menunggu data'
  | 'Disetujui'
  | 'Sudah ditransfer'
  | 'Selesai'
  | 'Ditolak';

export interface RefundApprovalEntry {
  id: string;
  actor: string;
  role: string;
  time: string;
  action: string;
}

export interface RefundRequest {
  id: string;
  bookingCode: string;
  guestName: string;
  guestPhoneMasked: string;
  amount: number;
  totalPaid: number;
  uniqueCode: number;
  reason: string;
  policy: string;
  status: RefundStatus;
  slaDate: string;
  bankName: string;
  bankAccountMasked: string;
  bankAccountFull: string;
  bankOwnerName: string;
  requiresSecond?: boolean;
  bankChanged?: boolean;
  notes?: string;
  transferDate?: string;
  transferRef?: string;
  transferProofFile?: string;
  approvalTimeline: RefundApprovalEntry[];
}

export type KavlingDayStatus =
  | 'Tersedia'
  | 'Maintenance'
  | 'Ditutup'
  | 'Penuh Manual';

export interface KavlingDateStatusEntry {
  status: KavlingDayStatus;
  reason: string;
}

export interface KavlingOption {
  id: string;
  name: string;
  lahan: string;
  spot: string;
  capacity: number;
  pricePerNight: number;
  weekendPrice?: number;
  holidayPrice?: number;
  taxPct?: number;
  weekdayTaxMode?: TaxMode;
  weekdayTaxValue?: number;
  weekendTaxMode?: TaxMode;
  weekendTaxValue?: number;
  taxIncluded?: boolean;
  remainingSlots: number;
  features: string[];
  photoUrl?: string;
  notes?: string;
  active?: boolean;
}

export interface PackageOption {
  id: string;
  name: string;
  pricePerNight: number;
  weekendPrice?: number;
  taxPct?: number;
  weekdayTaxMode?: TaxMode;
  weekdayTaxValue?: number;
  weekendTaxMode?: TaxMode;
  weekendTaxValue?: number;
  taxIncluded?: boolean;
  description: string;
  badge?: string;
  items?: string[];
  facilityIds?: string[];
  allowedSpots?: string[];
  minGuests?: number;
  maxGuests?: number;
  includedGuests?: number;
  extraPersonChargeEnabled?: boolean;
  extraPersonWeekdayPrice?: number;
  extraPersonWeekendPrice?: number;
  extraPersonIncludeExtraBed?: boolean;
  extraBedWeekdayPrice?: number;
  extraBedWeekendPrice?: number;
  extraChargeWeekdayTaxMode?: TaxMode;
  extraChargeWeekdayTaxValue?: number;
  extraChargeWeekendTaxMode?: TaxMode;
  extraChargeWeekendTaxValue?: number;
  extraChargeTaxIncluded?: boolean;
  showPublic?: boolean;
}

export interface AddOnOption {
  id: string;
  label: string;
  price: number;
  unit: 'malam' | 'paket';
  description: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  targetScreen: AdminScreen;
  bookingCode?: string;
}

export interface PublicDraftOrder {
  bookingCode: string;
  guestName: string;
  guestPhone: string;
  guestCount: number;
  kavlingId: string;
  packageId: string;
  addOnIds: string[];
  checkInDate: string;
  checkOutDate: string;
  subtotal: number;
  uniqueCode: number;
  totalAmount: number;
  dpAmount: number;
  payNowAmount: number;
  remainingAmount: number;
  notes: string;
}

export type DateFilterPreset = 'semua' | 'hari_ini' | 'besok' | 'minggu_ini';
export type ReservasiViewType = 'kartu' | 'tabel' | 'kalender';

export type StatusFilterOption =
  | 'semua'
  | ReservationStatus
  | 'pending_payment'
  | 'upcoming_checkin'
  | 'upcoming_checkout';

export interface CashierShiftTransaction {
  id: string;
  bookingCode: string;
  guestName: string;
  time: string;
  method: 'cash' | 'qris_transfer';
  amount: number;
  discount: number;
}

export interface CashierShiftState {
  shiftDate: string;
  cashierName: string;
  openingCash: number;
  cashOut: number;
  transactions: CashierShiftTransaction[];
  zReportCountToday: number;
  lastZClosedAt: string | null;
}

/* === Master Camp / Master Wisata Types === */
export interface LahanItem {
  id: string;
  name: string;
  areaHa: string;
  spotCount: number;
  kavlingCount: number;
  capacity: number;
  status: 'Aktif' | 'Nonaktif';
  description: string;
  photoUrl?: string;
}

export interface SpotItem {
  id: string;
  name: string;
  lahanName: string;
  kavlingCount: number;
  capacity: number;
  status: 'Aktif' | 'Nonaktif';
  notes?: string;
  photoUrl?: string;
}

export interface FacilityItem {
  id: string;
  name: string;
  category: string;
  usedInCount: number;
  isRentable?: boolean;
  stock?: number;
  weekdayPrice?: number;
  weekendPrice?: number;
  unitLabel?: 'malam' | 'paket' | 'orang';
  weekdayTaxMode?: TaxMode;
  weekdayTaxValue?: number;
  weekendTaxMode?: TaxMode;
  weekendTaxValue?: number;
  taxIncluded?: boolean;
  description?: string;
  status: 'Aktif' | 'Nonaktif';
}

export interface EquipmentItem {
  id: string;
  name: string;
  type: string;
  stock: number;
  priceLabel: string;
  weekdayPrice?: number;
  weekendPrice?: number;
  unitLabel?: 'malam' | 'paket' | 'orang';
  taxPct?: number;
  weekdayTaxMode?: TaxMode;
  weekdayTaxValue?: number;
  weekendTaxMode?: TaxMode;
  weekendTaxValue?: number;
  taxIncluded?: boolean;
  isOptionalPublic?: boolean;
  addonId?: string;
  description?: string;
  status: 'Aktif' | 'Nonaktif';
}

export interface PricingTaxSettings {
  taxPct: number;
  weekdayTaxMode: TaxMode;
  weekdayTaxValue: number;
  weekendTaxMode: TaxMode;
  weekendTaxValue: number;
  servicePct: number;
  taxIncluded: boolean;
}

export interface NavigationLabelsSettings {
  groups: {
    operasional: string;
    masterCamp: string;
    keuangan: string;
    lainnya: string;
    pengaturan: string;
  };
  titles: {
    dashboard: string;
    reservasi: string;
    scan_qr: string;
    lahan: string;
    spot: string;
    kavling: string;
    paket: string;
    fasilitas: string;
    voucher: string;
    pelanggan: string;
    pengaturan_label: string;
  };
  publicLabels: {
    unitSingular: string;
    areaLabel: string;
    spotLabel: string;
    paketLabel: string;
    fasilitasLabel: string;
  };
}

export type VoucherStatus = 'Aktif' | 'Dijadwalkan' | 'Kedaluwarsa';

export interface VoucherUsage {
  id: string;
  bookingCode: string;
  guestName: string;
  discountAmount: number;
  date: string;
}

export interface VoucherItem {
  id: string;
  code: string;
  name: string;
  type: 'Persen' | 'Nominal';
  valueLabel: string;
  minTransactionLabel: string;
  quotaLabel: string;
  validUntil: string;
  status: VoucherStatus;
  stackable: boolean;
  recentUsages: VoucherUsage[];
}

/* === Pengaturan Types === */
export interface StoreSettingsState {
  outletName: string;
  outletCode: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  openHours: string;
  timezone: string;
  currency: string;
  whatsappAdmin: string;
  instagram: string;
  publicNote: string;
  active: boolean;
}

export interface ReservationSettingsState {
  checkInTime: string;
  checkOutTime: string;
  minStay: number;
  minStayWeekend: number;
  lateGrace: string;
  dpPercent: number;
  fullPaymentWindow: string;
  dpUploadLimit: string;
  settlementDeadline: string;
  ktpRequirement: 'Opsional' | 'Wajib';
  ktpRetentionDays: number;
  secondApprovalThreshold: number;
  refundSlaDays: number;
}

export interface PaymentSettingsState {
  mode: 'qr_proof' | 'qr_dynamic';
  merchantName: string;
  nmid: string;
  uniqueCodeDigits: number;
  proofExpiryHours: number;
  maxProofSizeMb: number;
  manualTransferEnabled: boolean;
  bankName: string;
  bankAccount: string;
  bankOwner: string;
}

export interface NotificationTemplateRow {
  id: string;
  name: string;
  whatsapp: boolean;
  email: boolean;
  active: boolean;
}

export interface NotificationSettingsState {
  gowaStatus: 'Terhubung' | 'Terputus';
  gowaDevice: string;
  gowaPhone: string;
  senderEmail: string;
  emailActive: boolean;
  reminderTime: string;
  reminderActive: boolean;
  templates: NotificationTemplateRow[];
}

export interface MessageTemplateItem {
  id: string;
  name: string;
  code: string;
  active: boolean;
  whatsapp: boolean;
  email: boolean;
  emailSubject: string;
  body: string;
}

export interface AppearanceSettingsState {
  brandName: string;
  tagline: string;
  accentColor: '#1D4ED8' | '#047857' | '#0B235A';
  heroTitle: string;
  heroDescription: string;
  showPrice: boolean;
  showRemainingSlots: boolean;
  showRating: boolean;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  outlet: string;
  status: 'Aktif' | 'Nonaktif';
}

export interface RoleDefinition {
  id: string;
  name: string;
  userCount: number;
  permissions: string[];
}

export interface ReportSettingsState {
  companyName: string;
  address: string;
  phone: string;
  footerNote: string;
  defaultPeriod: 'Harian' | 'Mingguan' | 'Bulanan';
  startDay: number;
  sendTime: string;
  timezone: string;
  autoSend: boolean;
  recipients: string[];
  components: {
    revenueSummary: boolean;
    occupancy: boolean;
    perKavling: boolean;
    perPackage: boolean;
    bookingSource: boolean;
    refundList: boolean;
    guestList: boolean;
  };
  formatPdf: boolean;
  formatCsv: boolean;
}

/* === Keuangan & Operasional Lanjutan === */
export interface PaymentVerificationCase {
  id: string;
  bookingCode: string;
  guestName: string;
  guestPhone: string;
  kavling: string;
  datesLabel: string;
  packageLabel: string;
  totalBill: number;
  uniqueCode: number;
  expectedAmount: number;
  proofAmount: number;
  badgeType: 'DP 50%' | 'Lunas';
  proofFile: string;
  submittedAt: string;
  status: 'Menunggu verifikasi' | 'Diterima' | 'Ditolak';
}

export interface VerificationHistoryRow {
  id: string;
  time: string;
  bookingCode: string;
  guestName: string;
  amount: number;
  result: 'Diterima' | 'Ditolak';
  officer: string;
}

export interface ReconciliationRow {
  id: string;
  date: string;
  ledgerAmount: number;
  bankAmount: number;
  diffAmount: number;
  status: 'Cocok' | 'Selisih';
}

export interface UnmatchedPaymentEvent {
  id: string;
  channel: string;
  amount: number;
  time: string;
  reason: string;
  resolved?: string;
}

export interface RatePlanItem {
  id: string;
  name: string;
  active: boolean;
  scope: string;
  weekdayPrice: number;
  weekendPrice: number;
  holidayPrice: number;
  minStayNote: string;
}

export type CalendarDayCategory = 'weekday' | 'weekend' | 'holiday' | 'special';

export interface JuneCalendarDayInfo {
  day: number;
  category: CalendarDayCategory;
  pinus01Price: number;
  minStay: number;
  note: string;
}

export type BookingFlowChannel = 'online' | 'admin';

export interface BookingFlowStep {
  id: string;
  title: string;
  key: string;
  required: boolean;
  active: boolean;
  label?: string;
  previewLabel?: string;
  extraNote?: string;
  ktpRequired?: boolean;
}

export interface BookingFlowChannelConfig {
  templateCode: string;
  version: number;
  status: 'Aktif' | 'Draf';
  steps: BookingFlowStep[];
}

export interface AuditLogEntry {
  id: string;
  time: string;
  actor: string;
  action: string;
  entity: string;
  beforeAfter: string;
  reason: string;
}
