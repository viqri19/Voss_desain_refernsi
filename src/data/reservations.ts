import {
  AddOnOption,
  AppNotification,
  KavlingOption,
  PackageOption,
  RefundRequest,
  Reservation,
} from '../types/reservation';

export const TODAY_ISO = '2026-06-16';
export const TOMORROW_ISO = '2026-06-17';

export const OUTLET_INFO = {
  name: 'Lembayung Pinus',
  subtitle: 'Cikole · Outlet utama',
  city: 'Cikole, Lembang',
};

export const KAVLING_OPTIONS: KavlingOption[] = [
  {
    id: 'pinus-01',
    name: 'Pinus 01',
    lahan: 'Lahan Pinus',
    spot: 'Spot A',
    capacity: 4,
    pricePerNight: 450000,
    remainingSlots: 2,
    features: ['Listrik', 'Dekat toilet', 'Api unggun'],
  },
  {
    id: 'pinus-02',
    name: 'Pinus 02',
    lahan: 'Lahan Pinus',
    spot: 'Spot A',
    capacity: 4,
    pricePerNight: 420000,
    remainingSlots: 1,
    features: ['Listrik', 'Meja piknik', 'Air bersih'],
  },
  {
    id: 'cemara-03',
    name: 'Cemara 03',
    lahan: 'Lahan Cemara',
    spot: 'Spot B',
    capacity: 6,
    pricePerNight: 380000,
    remainingSlots: 3,
    features: ['Area luas', 'View lembah', 'Parkir dekat'],
  },
  {
    id: 'ground-a',
    name: 'Ground A',
    lahan: 'Lahan Ground',
    spot: 'Spot C',
    capacity: 8,
    pricePerNight: 300000,
    remainingSlots: 0,
    features: ['Lapangan grup', 'Listrik', 'Sumber air'],
  },
];

export const PACKAGES_CATALOG: PackageOption[] = [
  {
    id: 'tenda-lengkap',
    name: 'Paket Tenda Lengkap',
    pricePerNight: 150000,
    description: 'Tenda dome 4 orang, 2 matras, sleeping bag, lampu tenda.',
    badge: 'Paling diminati',
  },
  {
    id: 'bawa-sendiri',
    name: 'Bawa Tenda Sendiri',
    pricePerNight: 0,
    description: 'Hanya kavling. Cocok jika kamu sudah punya perlengkapan camping.',
  },
  {
    id: 'glamping',
    name: 'Paket Glamping',
    pricePerNight: 350000,
    description: 'Tenda bell, kasur, bantal, meja, dan kursi lipat.',
    badge: 'Nyaman tanpa repot',
  },
];

export const ADDON_OPTIONS: AddOnOption[] = [
  {
    id: 'extra-bed',
    label: 'Extra Bed',
    price: 75000,
    unit: 'malam',
    description: 'Kasur lipat tambahan + bantal. Sisa 3 unit.',
  },
  {
    id: 'paket-bbq',
    label: 'Paket BBQ',
    price: 125000,
    unit: 'paket',
    description: 'Alat bakar, arang, dan bumbu untuk 2–4 orang.',
  },
];

export const REVENUE_TREND_7D = [
  { day: '10', label: '1,85jt', value: 1850000, isToday: false },
  { day: '11', label: '2,40jt', value: 2400000, isToday: false },
  { day: '12', label: '1,65jt', value: 1650000, isToday: false },
  { day: '13', label: '3,10jt', value: 3100000, isToday: false },
  { day: '14', label: '2,85jt', value: 2850000, isToday: false },
  { day: '15', label: '2,10jt', value: 2100000, isToday: false },
  { day: '16', label: '3,25jt', value: 3250000, isToday: true },
];

export const INITIAL_REFUND_QUEUE: RefundRequest[] = [
  {
    id: 'RF-2406-018',
    bookingCode: 'LP-2406-018',
    guestName: 'Fajar Nugroho',
    guestPhoneMasked: '0857-••••-6540',
    amount: 525000,
    totalPaid: 525000,
    uniqueCode: 123,
    reason: 'Pembatalan tamu',
    policy: 'Batal H-8 · refund 100% DP',
    status: 'Perlu ditinjau',
    slaDate: '25 Jun 2026',
    bankName: 'BCA',
    bankAccountMasked: 'BCA •••• 4821',
    bankAccountFull: '5420 8812 4821',
    bankOwnerName: 'Fajar Nugroho',
    approvalTimeline: [
      {
        id: 'ap-18-1',
        actor: 'Fajar Nugroho',
        role: 'Tamu',
        time: '16 Jun 2026 · 08:15',
        action: 'Mengajukan pembatalan H-8 dan refund 100% DP.',
      },
    ],
  },
  {
    id: 'RF-2406-017',
    bookingCode: 'LP-2406-017',
    guestName: 'Intan Permata',
    guestPhoneMasked: '0857-••••-9912',
    amount: 2100000,
    totalPaid: 4200000,
    uniqueCode: 123,
    reason: 'Pembatalan tamu',
    policy: 'Batal H-4 · refund 50%',
    status: 'Butuh approval 2',
    slaDate: '24 Jun 2026',
    bankName: 'Mandiri',
    bankAccountMasked: 'Mandiri •••• 7710',
    bankAccountFull: '1320 0091 7710',
    bankOwnerName: 'Intan Permata',
    requiresSecond: true,
    notes: 'Nominal di atas Rp1.000.000, menunggu approver kedua.',
    approvalTimeline: [
      {
        id: 'ap-17-2',
        actor: 'Rina Kartika',
        role: 'Finance',
        time: '15 Jun 2026 · 14:20',
        action: 'Memberikan approval 1. Menunggu approver kedua (nominal > Rp1.000.000).',
      },
      {
        id: 'ap-17-1',
        actor: 'Intan Permata',
        role: 'Tamu',
        time: '15 Jun 2026 · 10:05',
        action: 'Mengajukan pembatalan H-4 (kebijakan refund 50%).',
      },
    ],
  },
  {
    id: 'RF-2406-016',
    bookingCode: 'LP-2406-016',
    guestName: 'Hendra Gunawan',
    guestPhoneMasked: '0812-••••-3310',
    amount: 375000,
    totalPaid: 375000,
    uniqueCode: 123,
    reason: 'Force majeure',
    policy: 'Dibatalkan outlet · refund 100%',
    status: 'Disetujui',
    slaDate: '23 Jun 2026',
    bankName: 'BRI',
    bankAccountMasked: 'BRI •••• 1129',
    bankAccountFull: '0024 0100 1129',
    bankOwnerName: 'Hendra Gunawan',
    approvalTimeline: [
      {
        id: 'ap-16-2',
        actor: 'Rina Kartika',
        role: 'Finance',
        time: '15 Jun 2026 · 16:10',
        action: 'Menyetujui refund 100% akibat penutupan cuaca ekstrem.',
      },
      {
        id: 'ap-16-1',
        actor: 'Adi Pratama',
        role: 'Admin outlet',
        time: '15 Jun 2026 · 11:30',
        action: 'Membuat tiket refund force majeure dari pos Cikole.',
      },
    ],
  },
  {
    id: 'RF-2406-015',
    bookingCode: 'LP-2406-015',
    guestName: 'Dewi Lestari',
    guestPhoneMasked: '0813-••••-8820',
    amount: 800000,
    totalPaid: 1600000,
    uniqueCode: 123,
    reason: 'Reschedule lebih murah',
    policy: 'Selisih harga · refund 100%',
    status: 'Sudah ditransfer',
    slaDate: '21 Jun 2026',
    bankName: 'BCA',
    bankAccountMasked: 'BCA •••• 9088',
    bankAccountFull: '7741 2201 9088',
    bankOwnerName: 'Dewi Lestari',
    transferDate: '14 Jun 2026',
    transferRef: 'TRF-BCA-1406-092',
    transferProofFile: 'bukti-transfer-dewi.pdf',
    approvalTimeline: [
      {
        id: 'ap-15-3',
        actor: 'Rina Kartika',
        role: 'Finance',
        time: '14 Jun 2026 · 15:40',
        action: 'Mencatat transfer manual TRF-BCA-1406-092 (bukti-transfer-dewi.pdf).',
      },
      {
        id: 'ap-15-2',
        actor: 'Rina Kartika',
        role: 'Finance',
        time: '14 Jun 2026 · 11:00',
        action: 'Menyetujui refund selisih harga reschedule.',
      },
    ],
  },
  {
    id: 'RF-2406-014',
    bookingCode: 'LP-2406-014',
    guestName: 'Yoga Prasetya',
    guestPhoneMasked: '0818-••••-4402',
    amount: 250000,
    totalPaid: 1140000,
    uniqueCode: 123,
    reason: 'Reschedule lebih murah',
    policy: 'Selisih harga · refund 100%',
    status: 'Menunggu data',
    slaDate: '22 Jun 2026',
    bankName: 'BNI',
    bankAccountMasked: 'BNI •••• 3340',
    bankAccountFull: '0882 1190 3340',
    bankOwnerName: 'Siti Rahma (Keluarga)',
    bankChanged: true,
    notes:
      'Rekening tujuan berbeda dari nama pemesan. Minta bukti rekening atau surat kuasa.',
    approvalTimeline: [
      {
        id: 'ap-14-2',
        actor: 'Rina Kartika',
        role: 'Finance',
        time: '14 Jun 2026 · 13:15',
        action: 'Meminta dokumen tambahan karena nama pemilik rekening berbeda.',
      },
      {
        id: 'ap-14-1',
        actor: 'Yoga Prasetya',
        role: 'Tamu',
        time: '14 Jun 2026 · 09:20',
        action: 'Mengajukan refund selisih jadwal.',
      },
    ],
  },
  {
    id: 'RF-2406-012',
    bookingCode: 'LP-2406-012',
    guestName: 'Andini Putri',
    guestPhoneMasked: '0812-••••-5542',
    amount: 520000,
    totalPaid: 520000,
    uniqueCode: 123,
    reason: 'Pembatalan tamu',
    policy: 'Batal H-7 · refund 100% DP',
    status: 'Selesai',
    slaDate: '19 Jun 2026',
    bankName: 'BCA',
    bankAccountMasked: 'BCA •••• 5542',
    bankAccountFull: '4490 1200 5542',
    bankOwnerName: 'Andini Putri',
    transferDate: '12 Jun 2026',
    transferRef: 'TRF-BCA-1206-077',
    transferProofFile: 'bukti-transfer-andini.pdf',
    approvalTimeline: [
      {
        id: 'ap-12-2',
        actor: 'Rina Kartika',
        role: 'Finance',
        time: '12 Jun 2026 · 16:30',
        action: 'Kasus ditutup selesai setelah konfirmasi tamu.',
      },
      {
        id: 'ap-12-1',
        actor: 'Rina Kartika',
        role: 'Finance',
        time: '12 Jun 2026 · 14:15',
        action: 'Mencatat transfer manual TRF-BCA-1206-077.',
      },
    ],
  },
  {
    id: 'RF-2406-011',
    bookingCode: 'LP-2406-001',
    guestName: 'Tono Wijaya',
    guestPhoneMasked: '0812-••••-3377',
    amount: 0,
    totalPaid: 1140123,
    uniqueCode: 123,
    reason: 'Pembatalan H-1',
    policy: 'Batal H-1 · tidak ada refund',
    status: 'Ditolak',
    slaDate: '20 Jun 2026',
    bankName: 'BCA',
    bankAccountMasked: 'BCA •••• 7112',
    bankAccountFull: '3310 4421 7112',
    bankOwnerName: 'Tono Wijaya',
    notes: 'Ditolak karena pembatalan H-1 berada di luar kebijakan refund.',
    approvalTimeline: [
      {
        id: 'ap-11-2',
        actor: 'Rina Kartika',
        role: 'Finance',
        time: '13 Jun 2026 · 10:05',
        action: 'Menolak pengajuan karena pembatalan dilakukan H-1.',
      },
      {
        id: 'ap-11-1',
        actor: 'Tono Wijaya',
        role: 'Tamu',
        time: '13 Jun 2026 · 08:40',
        action: 'Mengajukan permohonan refund pembatalan H-1.',
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    title: 'Bukti transfer masuk',
    description: 'Alya Rahmawati mengunggah bukti DP Rp675.123.',
    time: '10 menit lalu',
    unread: true,
    targetScreen: 'reservasi',
    bookingCode: 'LP-2406-031',
  },
  {
    id: 'n-2',
    title: 'Tamu menunggu check-in hari ini',
    description: 'Siti Nurhaliza & Dimas Saputra sudah lunas, siap scan QR.',
    time: '32 menit lalu',
    unread: true,
    targetScreen: 'scan_qr',
  },
  {
    id: 'n-3',
    title: 'Antrean refund butuh tindakan',
    description: 'Fajar Rp525.000 & Intan Permata butuh approval kedua.',
    time: '1 jam lalu',
    unread: true,
    targetScreen: 'refund',
  },
];

// Data Dummy 6.1 (persis 10 baris; total paid non-batal = Rp6.985.861; sisa tagihan = Rp3.465.246)
export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'res-031',
    bookingCode: 'LP-2406-031',
    qrisCode: '123',
    guestName: 'Alya Rahmawati',
    guestPhone: '0812-1144-4821',
    guestCount: 2,
    kavling: 'Pinus 01',
    spotArea: 'Lahan Pinus · Spot A',
    packageName: 'Paket Tenda Lengkap',
    addOn: 'Extra Bed',
    checkInDate: '2026-06-24',
    checkOutDate: '2026-06-26',
    totalAmount: 1350123,
    paidAmount: 675123,
    status: 'Perlu verifikasi',
    paymentStatus: 'DP 50%',
    source: 'Public',
    paymentMethod: 'QRIS · Bukti diunggah',
    paymentProofFile: 'bukti-transfer-alya.jpg',
    submittedAt: '16 Jun 2026 · 09:12',
    notes: 'Minta kavling yang dekat dengan toilet.',
    timeline: [
      {
        id: 't-031-2',
        time: '16 Jun 2026 · 09:12',
        title: 'Bukti transfer diunggah',
        detail: 'QRIS · bukti-transfer-alya.jpg senilai Rp675.123',
        actor: 'Situs Publik',
      },
      {
        id: 't-031-1',
        time: '16 Jun 2026 · 09:05',
        title: 'Reservasi dibuat',
        detail: 'Pinus 01 · Paket Tenda Lengkap, Extra Bed',
        actor: 'Situs Publik',
      },
    ],
  },
  {
    id: 'res-030',
    bookingCode: 'LP-2406-030',
    qrisCode: '123',
    guestName: 'Bagus Pratama',
    guestPhone: '0857-2290-1188',
    guestCount: 4,
    kavling: 'Cemara 03',
    spotArea: 'Lahan Cemara · Spot B',
    packageName: 'Paket Glamping',
    addOn: 'Glamping',
    checkInDate: '2026-06-19',
    checkOutDate: '2026-06-21',
    totalAmount: 1460123,
    paidAmount: 0,
    status: 'Belum bayar',
    paymentStatus: 'Belum bayar',
    source: 'Public',
    notes: 'Menunggu pembayaran QRIS.',
    timeline: [
      {
        id: 't-030-1',
        time: '16 Jun 2026 · 08:40',
        title: 'Reservasi publik dibuat',
        detail: 'Cemara 03 · 4 tamu',
        actor: 'Situs Publik',
      },
    ],
  },
  {
    id: 'res-029',
    bookingCode: 'LP-2406-029',
    qrisCode: '123',
    guestName: 'Siti Nurhaliza',
    guestPhone: '0813-8821-7744',
    guestCount: 2,
    kavling: 'Pinus 02',
    spotArea: 'Lahan Pinus · Spot A',
    packageName: 'Paket Tenda Lengkap',
    checkInDate: '2026-06-16',
    checkOutDate: '2026-06-18',
    totalAmount: 1140123,
    paidAmount: 1140123,
    status: 'Terkonfirmasi',
    paymentStatus: 'Lunas',
    source: 'Front Office',
    notes: 'Siap scan QR untuk check-in hari ini.',
    timeline: [
      {
        id: 't-029-1',
        time: '14 Jun 2026 · 14:20',
        title: 'Pembayaran lunas',
        detail: 'Rp1.140.123 dicatat di Front Office',
        actor: 'Adi Pratama',
      },
    ],
  },
  {
    id: 'res-032',
    bookingCode: 'LP-2406-032',
    qrisCode: '123',
    guestName: 'Budi Santoso',
    guestPhone: '0821-4400-9191',
    guestCount: 2,
    kavling: 'Cemara 03',
    spotArea: 'Lahan Cemara · Spot B',
    packageName: 'Bawa Tenda Sendiri',
    checkInDate: '2026-06-16',
    checkOutDate: '2026-06-18',
    totalAmount: 760123,
    paidAmount: 0,
    status: 'Belum bayar',
    paymentStatus: 'Belum bayar',
    source: 'Public',
    notes: 'Tamu jadwal hari ini, pembayaran masih belum masuk.',
    timeline: [
      {
        id: 't-032-1',
        time: '15 Jun 2026 · 20:15',
        title: 'Reservasi publik dibuat',
        detail: 'Cemara 03 · Bawa Tenda Sendiri',
        actor: 'Situs Publik',
      },
    ],
  },
  {
    id: 'res-028',
    bookingCode: 'LP-2406-028',
    qrisCode: '123',
    guestName: 'Dimas Saputra',
    guestPhone: '0812-7788-3020',
    guestCount: 2,
    kavling: 'Pinus 01',
    spotArea: 'Lahan Pinus · Spot A',
    packageName: 'Paket Tenda Lengkap',
    addOn: 'Extra Bed',
    checkInDate: '2026-06-16',
    checkOutDate: '2026-06-18',
    totalAmount: 1350123,
    paidAmount: 1350123,
    status: 'Terkonfirmasi',
    paymentStatus: 'Lunas',
    source: 'Public',
    notes: 'Sudah lunas. Siap check-in hari ini.',
    timeline: [
      {
        id: 't-028-1',
        time: '13 Jun 2026 · 19:05',
        title: 'Pembayaran QRIS terverifikasi',
        detail: 'Rp1.350.123 lunas',
        actor: 'Adi Pratama',
      },
    ],
  },
  {
    id: 'res-027',
    bookingCode: 'LP-2406-027',
    qrisCode: '123',
    guestName: 'Nadia Putri',
    guestPhone: '0856-7731-2240',
    guestCount: 2,
    kavling: 'Cemara 03',
    spotArea: 'Lahan Cemara · Spot B',
    packageName: 'Bawa Tenda Sendiri',
    checkInDate: '2026-06-16',
    checkOutDate: '2026-06-18',
    totalAmount: 760123,
    paidAmount: 760123,
    status: 'Check-in',
    paymentStatus: 'Lunas',
    source: 'Front Office',
    checkedInAt: '10:24',
    notes: 'Sudah check-in di Cemara 03 pukul 10:24 WIB.',
    timeline: [
      {
        id: 't-027-2',
        time: '16 Jun 2026 · 10:24',
        title: 'Check-in selesai',
        detail: 'Scan e-tiket di pos Cikole',
        actor: 'Adi Pratama',
      },
      {
        id: 't-027-1',
        time: '15 Jun 2026 · 15:00',
        title: 'Pembayaran lunas',
        detail: 'Rp760.123 · Front Office',
        actor: 'Adi Pratama',
      },
    ],
  },
  {
    id: 'res-033',
    bookingCode: 'LP-2406-033',
    qrisCode: '123',
    guestName: 'Maya Lestari',
    guestPhone: '0813-2244-7781',
    guestCount: 3,
    kavling: 'Pinus 02',
    spotArea: 'Lahan Pinus · Spot A',
    packageName: 'Paket Tenda Lengkap',
    checkInDate: '2026-06-20',
    checkOutDate: '2026-06-22',
    totalAmount: 1140123,
    paidAmount: 570123,
    status: 'Terkonfirmasi',
    paymentStatus: 'DP 50%',
    source: 'Public',
    notes: 'Pelunasan jatuh tempo 17 Jun 2026.',
    timeline: [
      {
        id: 't-033-1',
        time: '15 Jun 2026 · 11:20',
        title: 'DP 50% terverifikasi',
        detail: 'Rp570.123 via QRIS',
        actor: 'Adi Pratama',
      },
    ],
  },
  {
    id: 'res-025',
    bookingCode: 'LP-2406-025',
    qrisCode: '123',
    guestName: 'Rizky Maulana',
    guestPhone: '0819-1002-4455',
    guestCount: 2,
    kavling: 'Pinus 02',
    spotArea: 'Lahan Pinus · Spot A',
    packageName: 'Paket Tenda Lengkap',
    checkInDate: '2026-06-14',
    checkOutDate: '2026-06-16',
    totalAmount: 1140123,
    paidAmount: 1140123,
    status: 'Check-out',
    paymentStatus: 'Lunas',
    source: 'Public',
    checkedInAt: '14 Jun · 14:10',
    checkedOutAt: '11:42',
    notes: 'Sudah check-out pukul 11:42 WIB.',
    timeline: [
      {
        id: 't-025-1',
        time: '16 Jun 2026 · 11:42',
        title: 'Check-out selesai',
        detail: 'Unit Pinus 02 sudah dibersihkan',
        actor: 'Adi Pratama',
      },
    ],
  },
  {
    id: 'res-024',
    bookingCode: 'LP-2406-024',
    qrisCode: '123',
    guestName: 'Tono Wijaya',
    guestPhone: '0812-9001-3377',
    guestCount: 2,
    kavling: 'Pinus 02',
    spotArea: 'Lahan Pinus · Spot A',
    packageName: 'Paket Tenda Lengkap',
    checkInDate: '2026-06-18',
    checkOutDate: '2026-06-20',
    totalAmount: 1140123,
    paidAmount: 0,
    status: 'Dibatalkan',
    paymentStatus: 'Belum bayar',
    source: 'Front Office',
    notes: 'Dibatalkan oleh tamu sebelum pembayaran.',
    timeline: [
      {
        id: 't-024-1',
        time: '15 Jun 2026 · 09:30',
        title: 'Reservasi dibatalkan',
        detail: 'Belum ada pembayaran masuk',
        actor: 'Adi Pratama',
      },
    ],
  },
  {
    id: 'res-023',
    bookingCode: 'LP-2406-023',
    qrisCode: '123',
    guestName: 'Intan Permata',
    guestPhone: '0857-3007-9912',
    guestCount: 4,
    kavling: 'Pinus 01',
    spotArea: 'Lahan Pinus · Spot A',
    packageName: 'Paket Tenda Lengkap',
    addOn: 'Extra Bed',
    checkInDate: '2026-06-18',
    checkOutDate: '2026-06-20',
    totalAmount: 1350123,
    paidAmount: 1350123,
    status: 'Terkonfirmasi',
    paymentStatus: 'Lunas',
    source: 'Public',
    notes: 'Lunas via QRIS.',
    timeline: [
      {
        id: 't-023-1',
        time: '14 Jun 2026 · 17:45',
        title: 'Pembayaran lunas',
        detail: 'Rp1.350.123 terverifikasi',
        actor: 'Adi Pratama',
      },
    ],
  },
];

export function formatRupiahNoSpace(amount: number): string {
  return (
    'Rp' +
    new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  );
}

const HARI_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const BULAN_PENUH = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const BULAN_SINGKAT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatShortIdDate(iso: string, withYear = false): string {
  const [y, m, d] = iso.split('-').map(Number);
  const mon = BULAN_SINGKAT[(m || 1) - 1];
  return withYear ? `${d} ${mon} ${y}` : `${d} ${mon}`;
}

export function formatFullIndonesianDayDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return `${HARI_ID[dt.getDay()]}, ${d} ${BULAN_PENUH[(m || 1) - 1]} ${y}`;
}

export function calcNights(checkIn: string, checkOut: string): number {
  const [y1, m1, d1] = checkIn.split('-').map(Number);
  const [y2, m2, d2] = checkOut.split('-').map(Number);
  const t1 = new Date(y1, (m1 || 1) - 1, d1 || 1).getTime();
  const t2 = new Date(y2, (m2 || 1) - 1, d2 || 1).getTime();
  return Math.max(1, Math.round((t2 - t1) / 86400000));
}

export function getRemainingAmount(r: Reservation): number {
  return Math.max(0, r.totalAmount - r.paidAmount);
}

export function calculateBookingPricing(
  kavlingId: string,
  packageId: string,
  addOnIds: string[],
  checkInDate: string,
  checkOutDate: string
) {
  const kav =
    KAVLING_OPTIONS.find((k) => k.id === kavlingId) || KAVLING_OPTIONS[0];
  const pkg =
    PACKAGES_CATALOG.find((p) => p.id === packageId) || PACKAGES_CATALOG[0];
  const nights = calcNights(checkInDate, checkOutDate);

  const kavlingTotal = kav.pricePerNight * nights;
  const packageTotal = pkg.pricePerNight * nights;
  const addOnItems = addOnIds
    .map((id) => ADDON_OPTIONS.find((a) => a.id === id))
    .filter((a): a is AddOnOption => Boolean(a))
    .map((a) => ({
      ...a,
      subtotal: a.unit === 'malam' ? a.price * nights : a.price,
    }));

  const addOnTotal = addOnItems.reduce((sum, a) => sum + a.subtotal, 0);
  const subtotal = kavlingTotal + packageTotal + addOnTotal;
  const uniqueCode = 123;
  const totalAmount = subtotal + uniqueCode;
  const dpAmount = Math.round(subtotal * 0.5);
  const payNowAmount = dpAmount + uniqueCode;
  const remainingAmount = totalAmount - payNowAmount;

  return {
    kav,
    pkg,
    nights,
    kavlingTotal,
    packageTotal,
    addOnItems,
    addOnTotal,
    subtotal,
    uniqueCode,
    totalAmount,
    dpAmount,
    payNowAmount,
    remainingAmount,
  };
}
