export type AppMode = 'admin' | 'public';

export type PublicScreen = 'booking' | 'payment' | 'eticket';

export type AdminScreen =
  | 'dashboard'
  | 'reservasi'
  | 'scan_qr'
  | 'refund'
  | 'kasir'
  | 'stok'
  | 'verifikasi'
  | 'laporan'
  | 'pengaturan';

export type ReservationStatus =
  | 'Perlu verifikasi'
  | 'Belum bayar'
  | 'Terkonfirmasi'
  | 'Check-in'
  | 'Check-out'
  | 'Dibatalkan';

export type PaymentStatusLabel = 'DP 50%' | 'Belum bayar' | 'Lunas';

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
  id: string; // e.g. RF-2406-018
  bookingCode: string; // e.g. LP-2406-018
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

export interface KavlingOption {
  id: string;
  name: string;
  lahan: string;
  spot: string;
  capacity: number;
  pricePerNight: number;
  remainingSlots: number;
  features: string[];
}

export interface PackageOption {
  id: string;
  name: string;
  pricePerNight: number;
  description: string;
  badge?: string;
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
export type ReservasiViewType = 'kartu' | 'tabel';
