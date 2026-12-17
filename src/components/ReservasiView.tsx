import React from 'react';
import {
  Globe,
  LayoutGrid,
  Plus,
  RotateCcw,
  Search,
  Table2,
} from 'lucide-react';
import {
  formatRupiahNoSpace,
  getRemainingAmount,
  TODAY_ISO,
  TOMORROW_ISO,
} from '../data/reservations';
import {
  DateFilterPreset,
  Reservation,
  ReservationStatus,
  ReservasiViewType,
} from '../types/reservation';
import { ReservationCard } from './ReservationCard';
import { ReservationTable } from './ReservationTable';

export type StatusTabFilter = 'semua' | ReservationStatus | 'pending_payment';

interface ReservasiViewProps {
  reservations: Reservation[];
  activeStatusTab: StatusTabFilter;
  onChangeStatusTab: (tab: StatusTabFilter) => void;
  onOpenPublicMode: () => void;
  onOpenNewModal: () => void;
  onOpenDetail: (r: Reservation) => void;
  onAcceptPayment: (r: Reservation) => void;
  onRemindPayment: (r: Reservation) => void;
  onCheckIn: (r: Reservation) => void;
  onCheckOut: (r: Reservation) => void;
  onSendWhatsApp: (r: Reservation) => void;
  onOpenTicket: (r: Reservation) => void;
  onRequestCancel: (r: Reservation) => void;
}

export const ReservasiView: React.FC<ReservasiViewProps> = ({
  reservations,
  activeStatusTab,
  onChangeStatusTab,
  onOpenPublicMode,
  onOpenNewModal,
  onOpenDetail,
  onAcceptPayment,
  onRemindPayment,
  onCheckIn,
  onCheckOut,
  onSendWhatsApp,
  onOpenTicket,
  onRequestCancel,
}) => {
  const [dateFilter, setDateFilter] = React.useState<DateFilterPreset>('semua');
  const [viewType, setViewType] = React.useState<ReservasiViewType>('kartu');
  const [searchQuery, setSearchQuery] = React.useState('');

  // Mini statistik
  const verifyCount = reservations.filter(
    (r) => r.status === 'Perlu verifikasi'
  ).length;
  const arrivingTodayCount = reservations.filter(
    (r) =>
      r.status !== 'Dibatalkan' &&
      (r.checkInDate === TODAY_ISO || r.status === 'Check-in')
  ).length;
  const totalRemaining = reservations
    .filter((r) => r.status !== 'Dibatalkan')
    .reduce((sum, r) => sum + getRemainingAmount(r), 0);

  const countByStatus = (s: ReservationStatus) =>
    reservations.filter((r) => r.status === s).length;

  const statusTabs: { id: StatusTabFilter; label: string; count: number }[] = [
    { id: 'semua', label: 'Semua', count: reservations.length },
    {
      id: 'Perlu verifikasi',
      label: 'Perlu verifikasi',
      count: countByStatus('Perlu verifikasi'),
    },
    {
      id: 'Belum bayar',
      label: 'Belum bayar',
      count: countByStatus('Belum bayar'),
    },
    {
      id: 'Terkonfirmasi',
      label: 'Terkonfirmasi',
      count: countByStatus('Terkonfirmasi'),
    },
    { id: 'Check-in', label: 'Check-in', count: countByStatus('Check-in') },
    { id: 'Check-out', label: 'Check-out', count: countByStatus('Check-out') },
    {
      id: 'Dibatalkan',
      label: 'Dibatalkan',
      count: countByStatus('Dibatalkan'),
    },
  ];

  const filtered = React.useMemo(() => {
    return reservations.filter((r) => {
      if (activeStatusTab === 'pending_payment') {
        if (r.status === 'Dibatalkan' || getRemainingAmount(r) === 0) {
          return false;
        }
      } else if (activeStatusTab !== 'semua' && r.status !== activeStatusTab) {
        return false;
      }

      if (dateFilter === 'hari_ini') {
        const covers =
          r.checkInDate === TODAY_ISO ||
          r.checkOutDate === TODAY_ISO ||
          r.status === 'Check-in';
        if (!covers) return false;
      } else if (dateFilter === 'besok') {
        if (r.checkInDate !== TOMORROW_ISO) return false;
      } else if (dateFilter === 'minggu_ini') {
        if (r.checkInDate < '2026-06-14' || r.checkInDate > '2026-06-21') {
          return false;
        }
      }

      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const hay = [
          r.guestName,
          r.bookingCode,
          r.guestPhone,
          r.kavling,
          r.packageName,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [reservations, activeStatusTab, dateFilter, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Operasional
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Reservasi
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Pantau booking, verifikasi pembayaran, dan siapkan tamu yang datang
            hari ini.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPublicMode}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] transition-colors h-9"
          >
            <Globe className="w-4 h-4" strokeWidth={1.8} />
            <span>Halaman publik</span>
          </button>
          <button
            type="button"
            onClick={onOpenNewModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors h-9"
          >
            <Plus className="w-4 h-4" strokeWidth={1.8} />
            <span>Reservasi baru</span>
          </button>
        </div>
      </div>

      {/* Mini Statistik (3 kartu putih) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Perlu verifikasi
          </div>
          <div className="text-lg font-bold text-[#B45309] font-mono-tabular mt-1">
            {verifyCount} pembayaran
          </div>
        </div>

        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Tamu datang hari ini
          </div>
          <div className="text-lg font-bold text-[#1D4ED8] font-mono-tabular mt-1">
            {arrivingTodayCount} reservasi
          </div>
        </div>

        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Sisa tagihan
          </div>
          <div className="text-lg font-bold text-[#0B1F4B] font-mono-tabular mt-1">
            {formatRupiahNoSpace(totalRemaining)}
          </div>
        </div>
      </section>

      {/* Toolbar (satu kartu putih, flat) */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
        {/* Baris 1: Tab status segmented | Filter tanggal | Toggle Kartu/Tabel */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Tab Status */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5]">
            {statusTabs.map((tab) => {
              const isActive = activeStatusTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeStatusTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#344B73] hover:text-[#0B1F4B]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      isActive ? 'text-blue-100' : 'text-[#647DA6]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
            {activeStatusTab === 'pending_payment' && (
              <button
                type="button"
                onClick={() => onChangeStatusTab('semua')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] whitespace-nowrap"
              >
                <span>Pending payment</span>
                <span className="font-mono-tabular">×</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Tanggal */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5]">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'hari_ini', label: 'Hari ini' },
                  { id: 'besok', label: 'Besok' },
                  { id: 'minggu_ini', label: 'Minggu ini' },
                ] as { id: DateFilterPreset; label: string }[]
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDateFilter(d.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    dateFilter === d.id
                      ? 'bg-white text-[#1D4ED8] border border-[#DCE7F5]'
                      : 'text-[#344B73] hover:text-[#0B1F4B]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            {/* Toggle Kartu / Tabel */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5]">
              <button
                type="button"
                onClick={() => setViewType('kartu')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewType === 'kartu'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#344B73] hover:text-[#0B1F4B]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Kartu</span>
              </button>
              <button
                type="button"
                onClick={() => setViewType('tabel')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewType === 'tabel'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#344B73] hover:text-[#0B1F4B]'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Tabel</span>
              </button>
            </div>
          </div>
        </div>

        {/* Baris 2: Input Pencarian */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, kode, HP, kavling..."
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white pl-9 pr-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </section>

      {/* Konten Kartu / Tabel */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-10 text-center space-y-3 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <h2 className="text-base font-bold text-[#0B1F4B]">
            Tidak ada reservasi yang cocok
          </h2>
          <p className="text-xs text-[#647DA6]">
            Ubah kata kunci pencarian atau reset filter untuk menampilkan semua
            daftar reservasi.
          </p>
          <button
            type="button"
            onClick={() => {
              onChangeStatusTab('semua');
              setDateFilter('semua');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Reset filter</span>
          </button>
        </div>
      ) : viewType === 'tabel' ? (
        <ReservationTable
          reservations={filtered}
          onOpenDetail={onOpenDetail}
          onAcceptPayment={onAcceptPayment}
          onCheckIn={onCheckIn}
          onCheckOut={onCheckOut}
          onOpenTicket={onOpenTicket}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {filtered.map((r) => (
            <ReservationCard
              key={r.id}
              reservation={r}
              onOpenDetail={onOpenDetail}
              onAcceptPayment={onAcceptPayment}
              onRemindPayment={onRemindPayment}
              onCheckIn={onCheckIn}
              onCheckOut={onCheckOut}
              onSendWhatsApp={onSendWhatsApp}
              onOpenTicket={onOpenTicket}
              onRequestCancel={onRequestCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};
