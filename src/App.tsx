import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { PublicBookingView } from './components/PublicBookingView';
import { PublicPaymentStatus } from './components/PublicCheckoutViews';
import { ComingSoonView, RefundView } from './components/RefundAndStubsView';
import {
  DetailDrawer,
  NewReservationModal,
  TicketModal,
} from './components/ReservationModals';
import { ReservasiView, StatusTabFilter } from './components/ReservasiView';
import { ScanQrView } from './components/ScanQrView';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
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
  AppMode,
  AppNotification,
  PublicDraftOrder,
  RefundRequest,
  Reservation,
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

export default function App() {
  const [mode, setMode] = React.useState<AppMode>('admin');
  const [screen, setScreen] = React.useState<AdminScreen>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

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

  const [reservasiTab, setReservasiTab] =
    React.useState<StatusTabFilter>('semua');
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

  // Handlers Reservasi
  const handleAcceptPayment = (r: Reservation) => {
    setReservations((prev) =>
      prev.map((item) => {
        if (item.id !== r.id) return item;
        return {
          ...item,
          paidAmount: item.totalAmount,
          status: 'Terkonfirmasi',
          paymentStatus: 'Lunas',
          paymentMethod: item.paymentMethod || 'QRIS · Terverifikasi',
          timeline: [
            {
              id: `tl-${Date.now()}`,
              time: '16 Jun 2026 · Baru saja',
              title: 'Pembayaran diterima & diverifikasi',
              detail: `Total ${formatRupiahNoSpace(item.totalAmount)} lunas. E-tiket dikirim.`,
              actor: 'Adi Pratama',
            },
            ...item.timeline,
          ],
        };
      })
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
    notes: string;
  }) => {
    const kav =
      KAVLING_OPTIONS.find((k) => k.id === payload.kavlingId) ||
      KAVLING_OPTIONS[0];
    const pkg =
      PACKAGES_CATALOG.find((p) => p.name === payload.packageName) ||
      PACKAGES_CATALOG[0];
    const nights = calcNights(payload.checkInDate, payload.checkOutDate);
    const totalAmount = Math.max(
      250000,
      (kav.pricePerNight + pkg.pricePerNight) * nights
    );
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
      paymentMethod: payload.paidAmount > 0 ? 'Kasir Front Office' : undefined,
      submittedAt: '16 Jun 2026 · Baru saja',
      notes: payload.notes || undefined,
      timeline: [
        {
          id: `tl-${Date.now()}`,
          time: '16 Jun 2026 · Baru saja',
          title: 'Reservasi baru dibuat',
          detail: `${kav.name} · ${pkg.name}`,
          actor: 'Adi Pratama',
        },
      ],
    };

    setReservations((prev) => [newRes, ...prev]);
    setNewModalOpen(false);
    setReservasiTab('semua');
    showToast(`Reservasi ${bookingCode} (${payload.guestName}) ditambahkan.`);
  };

  const handleSyncPublicBooking = (
    draft: PublicDraftOrder,
    state: PublicPaymentStatus,
    proofFile: string | null
  ) => {
    const kav =
      KAVLING_OPTIONS.find((k) => k.id === draft.kavlingId) ||
      KAVLING_OPTIONS[0];
    const pkg =
      PACKAGES_CATALOG.find((p) => p.id === draft.packageId) ||
      PACKAGES_CATALOG[0];
    const addOnLabels = draft.addOnIds
      .map((id) => ADDON_OPTIONS.find((a) => a.id === id)?.label)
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
        ? 'DP 50%'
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
                    detail: `${kav.name} · ${formatRupiahNoSpace(paidAmt || draft.payNowAmount)}`,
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
                  action: 'Meminta kelengkapan data rekening atau surat kuasa dari tamu.',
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
                  action: 'Dokumen tambahan diterima dan ditandai lengkap untuk ditinjau.',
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
            setReservasiTab('semua');
          }
        }}
        onOpenPublicMode={() => setMode('public')}
        verifyBadgeCount={verifyBadgeCount}
        refundBadgeCount={refundBadgeCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          activeScreen={screen}
          notifications={notifications}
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
          {screen === 'dashboard' && (
            <DashboardView
              reservations={reservations}
              refundQueue={refundQueue}
              onNavigateScreen={(s) => {
                setScreen(s);
                if (s === 'reservasi') setReservasiTab('semua');
              }}
              onOpenPendingPaymentFilter={() => {
                setReservasiTab('pending_payment');
                setScreen('reservasi');
              }}
              onOpenVerifyFilter={() => {
                setReservasiTab('Perlu verifikasi');
                setScreen('reservasi');
              }}
              onSelectReservation={(r) => setSelectedDetailId(r.id)}
            />
          )}

          {screen === 'reservasi' && (
            <ReservasiView
              reservations={reservations}
              activeStatusTab={reservasiTab}
              onChangeStatusTab={setReservasiTab}
              onOpenPublicMode={() => setMode('public')}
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

          {(screen === 'kasir' ||
            screen === 'stok' ||
            screen === 'verifikasi' ||
            screen === 'laporan' ||
            screen === 'pengaturan') && (
            <ComingSoonView
              screen={screen}
              onNavigateScreen={(s) => setScreen(s)}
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
