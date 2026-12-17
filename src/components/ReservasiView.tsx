import React from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  FileSpreadsheet,
  Filter,
  LayoutGrid,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Table2,
  X,
} from 'lucide-react';
import {
  formatRupiahNoSpace,
  getRemainingAmount,
  TODAY_ISO,
  TOMORROW_ISO,
} from '../data/reservations';
import {
  CashierShiftState,
  DateFilterPreset,
  KavlingDateStatusEntry,
  KavlingOption,
  NavigationLabelsSettings,
  Reservation,
  ReservasiViewType,
  StatusFilterOption,
} from '../types/reservation';
import { exportScheduleExcel } from '../utils/exportReports';
import { CashierReportModal } from './CashierReportModal';
import { ReservationCalendarView } from './ReservationCalendarView';
import { ReservationCard } from './ReservationCard';
import { ReservationTable } from './ReservationTable';

export type StatusTabFilter = StatusFilterOption;

interface ReservasiViewProps {
  reservations: Reservation[];
  kavlings?: KavlingOption[];
  kavlingDateStatuses?: Record<string, KavlingDateStatusEntry>;
  navLabels?: NavigationLabelsSettings;
  selectedStatusFilters: StatusFilterOption[];
  onChangeStatusFilters: (filters: StatusFilterOption[]) => void;
  cashierShift: CashierShiftState;
  onUpdateOpeningCash: (amount: number) => void;
  onPrintZReport: () => void;
  onToast: (msg: string) => void;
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

export function matchesStatusFilterOption(
  r: Reservation,
  opt: StatusFilterOption
): boolean {
  if (opt === 'semua') return true;
  if (opt === 'pending_payment') {
    return r.status !== 'Dibatalkan' && getRemainingAmount(r) > 0;
  }
  if (opt === 'upcoming_checkin') {
    return (
      r.status !== 'Dibatalkan' &&
      r.status !== 'Check-in' &&
      r.status !== 'Check-out' &&
      r.checkInDate >= TODAY_ISO
    );
  }
  if (opt === 'upcoming_checkout') {
    return (
      r.status !== 'Dibatalkan' &&
      r.status !== 'Check-out' &&
      r.checkOutDate >= TODAY_ISO
    );
  }
  return r.status === opt;
}

const FILTER_OPTIONS: { id: StatusFilterOption; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'Perlu verifikasi', label: 'Perlu verifikasi' },
  { id: 'Belum bayar', label: 'Belum bayar' },
  { id: 'Terkonfirmasi', label: 'Terkonfirmasi' },
  { id: 'Check-in', label: 'Check-in' },
  { id: 'Check-out', label: 'Check-out' },
  { id: 'Dibatalkan', label: 'Batal' },
  { id: 'upcoming_checkin', label: 'Upcoming Check-in' },
  { id: 'upcoming_checkout', label: 'Upcoming Check-out' },
];

export const ReservasiView: React.FC<ReservasiViewProps> = ({
  reservations,
  kavlings,
  kavlingDateStatuses,
  navLabels,
  selectedStatusFilters,
  onChangeStatusFilters,
  cashierShift,
  onUpdateOpeningCash,
  onPrintZReport,
  onToast,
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
  const [filterDropdownOpen, setFilterDropdownOpen] = React.useState(false);
  const [reportModalOpen, setReportModalOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!filterDropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setFilterDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [filterDropdownOpen]);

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

  const countForOption = (opt: StatusFilterOption) =>
    reservations.filter((r) => matchesStatusFilterOption(r, opt)).length;

  const toggleFilterOption = (opt: StatusFilterOption) => {
    if (opt === 'semua') {
      onChangeStatusFilters([]);
      return;
    }
    const cleaned = selectedStatusFilters.filter((f) => f !== 'semua');
    if (cleaned.includes(opt)) {
      onChangeStatusFilters(cleaned.filter((f) => f !== opt));
    } else {
      onChangeStatusFilters([...cleaned, opt]);
    }
  };

  const activeFilters: StatusFilterOption[] = selectedStatusFilters.filter(
    (f) => f !== 'semua'
  );

  const getOptionLabel = (opt: StatusFilterOption) => {
    if (opt === 'pending_payment') return 'Pending payment';
    return FILTER_OPTIONS.find((o) => o.id === opt)?.label || opt;
  };

  const filtered = React.useMemo(() => {
    return reservations.filter((r) => {
      if (activeFilters.length > 0) {
        const matchesAny = activeFilters.some((opt) =>
          matchesStatusFilterOption(r, opt)
        );
        if (!matchesAny) return false;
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
  }, [reservations, activeFilters, dateFilter, searchQuery]);

  const handleExportExcel = () => {
    const statusLabel =
      activeFilters.length === 0
        ? 'Semua status'
        : activeFilters.map(getOptionLabel).join(', ');
    const dateLabel =
      dateFilter === 'semua'
        ? 'Semua tanggal'
        : dateFilter === 'hari_ini'
        ? 'Hari ini'
        : dateFilter === 'besok'
        ? 'Besok'
        : 'Minggu ini';
    const summary = `${statusLabel} | ${dateLabel}${
      searchQuery.trim() ? ` | Cari: "${searchQuery.trim()}"` : ''
    }`;

    exportScheduleExcel(filtered, summary);
    onToast(
      `Jadwal reservasi (${filtered.length} baris) diunduh dalam format Excel.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / {navLabels?.groups.operasional || 'Operasional'}
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            {navLabels?.titles.reservasi || 'Reservasi'}
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Pantau booking, verifikasi pembayaran, dan siapkan tamu yang datang
            hari ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] transition-colors h-9"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#047857]" strokeWidth={1.8} />
            <span>Cetak Jadwal Excel</span>
          </button>

          <button
            type="button"
            onClick={() => setReportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#0B1F4B] hover:border-[#93B8F3] hover:text-[#1D4ED8] transition-colors h-9"
          >
            <Printer className="w-4 h-4 text-[#1D4ED8]" strokeWidth={1.8} />
            <span>X / Z-Report</span>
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
        {/* Baris 1: Dropdown Multi-Filter Status | Filter tanggal | Toggle Kartu/Tabel/Kalender */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Dropdown Multi-Select Filter Status & Upcoming */}
          <div className="flex flex-wrap items-center gap-2" ref={dropdownRef}>
            <div className="relative">
              <button
                type="button"
                onClick={() => setFilterDropdownOpen((prev) => !prev)}
                aria-expanded={filterDropdownOpen}
                className={`h-9 inline-flex items-center gap-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                  activeFilters.length > 0
                    ? 'bg-[#EFF6FF] border-[#C7DDFC] text-[#1D4ED8]'
                    : 'bg-[#F4F8FD] border-[#DCE7F5] text-[#0B1F4B] hover:border-[#93B8F3]'
                }`}
              >
                <Filter className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                <span>
                  {activeFilters.length === 0
                    ? 'Filter status: Semua'
                    : activeFilters.length === 1
                    ? `Filter: ${getOptionLabel(activeFilters[0])}`
                    : `Filter: ${activeFilters.length} dipilih`}
                </span>
                <span className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-white border border-[#DCE7F5] text-[#344B73]">
                  {filtered.length}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    filterDropdownOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.8}
                />
              </button>

              {filterDropdownOpen && (
                <div className="absolute left-0 top-full mt-1.5 z-30 w-64 bg-white border border-[#E0E9F6] rounded-xl shadow-[0_6px_18px_rgba(12,34,88,0.12)] py-2">
                  <div className="px-3 pb-1.5 mb-1 border-b border-[#EEF4FC] flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#647DA6]">
                      Pilih satu atau beberapa
                    </span>
                    {activeFilters.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onChangeStatusFilters([])}
                        className="text-[11px] font-semibold text-[#1D4ED8] hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto px-1.5 space-y-0.5">
                    {FILTER_OPTIONS.map((opt) => {
                      const isSemua = opt.id === 'semua';
                      const checked = isSemua
                        ? activeFilters.length === 0
                        : activeFilters.includes(opt.id);
                      const count = countForOption(opt.id);

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleFilterOption(opt.id)}
                          className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                            checked
                              ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                              : 'text-[#344B73] hover:bg-[#F4F8FD]'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                checked
                                  ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                  : 'bg-white border-[#CBD8EC]'
                              }`}
                            >
                              {checked && (
                                <Check className="w-3 h-3" strokeWidth={2.5} />
                              )}
                            </span>
                            <span className="truncate">{opt.label}</span>
                          </span>
                          <span className="font-mono-tabular text-[11px] text-[#647DA6] shrink-0">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Chips filter yang sedang dipilih */}
            {activeFilters.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => toggleFilterOption(opt)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC] hover:bg-[#DBEAFE]"
              >
                <span>{getOptionLabel(opt)}</span>
                <X className="w-3 h-3" strokeWidth={2} />
              </button>
            ))}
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

            {/* Toggle Kartu / Tabel / Kalender */}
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
              <button
                type="button"
                onClick={() => setViewType('kalender')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewType === 'kalender'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#344B73] hover:text-[#0B1F4B]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Kalender</span>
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

      {/* Konten Kartu / Tabel / Kalender */}
      {viewType === 'kalender' ? (
        <ReservationCalendarView
          reservations={reservations}
          kavlingNames={['Pinus 01', 'Pinus 02', 'Cemara 03', 'Ground A']}
          kavlings={kavlings}
          kavlingDateStatuses={kavlingDateStatuses}
          onOpenDetail={onOpenDetail}
        />
      ) : filtered.length === 0 ? (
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
              onChangeStatusFilters([]);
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

      {/* Modal Cetak X-Report / Z-Report */}
      {reportModalOpen && (
        <CashierReportModal
          shift={cashierShift}
          onUpdateOpeningCash={onUpdateOpeningCash}
          onPrintZReport={onPrintZReport}
          onToast={onToast}
          onClose={() => setReportModalOpen(false)}
        />
      )}
    </div>
  );
};
