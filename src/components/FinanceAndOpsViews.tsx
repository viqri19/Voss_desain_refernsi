import React from 'react';
import {
  CheckCircle2,
  Download,
  FileImage,
  Search,
  ShieldAlert,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import {
  formatRupiahNoSpace,
  formatShortIdDate,
  REVENUE_TREND_7D,
} from '../data/reservations';
import {
  AuditLogEntry,
  PaymentVerificationCase,
  ReconciliationRow,
  Reservation,
  UnmatchedPaymentEvent,
  VerificationHistoryRow,
} from '../types/reservation';

/* =========================================================
   PROMPT 16 — VERIFIKASI PEMBAYARAN
========================================================= */
interface VerifikasiPembayaranViewProps {
  cases: PaymentVerificationCase[];
  historyRows: VerificationHistoryRow[];
  reconciliationRows: ReconciliationRow[];
  unmatchedEvents: UnmatchedPaymentEvent[];
  onAcceptCase: (c: PaymentVerificationCase) => void;
  onRejectCase: (c: PaymentVerificationCase, reason: string, notes: string) => void;
  onRequestReupload: (c: PaymentVerificationCase) => void;
  onResolveUnmatched: (id: string, actionLabel: string) => void;
  onToast: (msg: string) => void;
}

export const VerifikasiPembayaranView: React.FC<VerifikasiPembayaranViewProps> = ({
  cases,
  historyRows,
  reconciliationRows,
  unmatchedEvents,
  onAcceptCase,
  onRejectCase,
  onRequestReupload,
  onResolveUnmatched,
  onToast,
}) => {
  const [activeTab, setActiveTab] = React.useState<
    'waiting' | 'history' | 'reconcile' | 'unmatched'
  >('waiting');
  const pendingCases = cases.filter((c) => c.status === 'Menunggu verifikasi');
  const [selectedId, setSelectedId] = React.useState<string>(
    pendingCases[0]?.id || cases[0]?.id || ''
  );
  const [rejectModalOpen, setRejectModalOpen] = React.useState(false);
  const [rejectReason, setRejectReason] = React.useState('Nominal tidak cocok');
  const [rejectNotes, setRejectNotes] = React.useState('');
  const [fullImageModalOpen, setFullImageModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (!pendingCases.some((c) => c.id === selectedId) && pendingCases.length > 0) {
      setSelectedId(pendingCases[0].id);
    }
  }, [cases]);

  const selectedCase =
    pendingCases.find((c) => c.id === selectedId) || pendingCases[0] || null;

  const pendingAmountTotal = pendingCases.reduce(
    (sum, c) => sum + c.proofAmount,
    0
  );
  const unresolvedCount = unmatchedEvents.filter((e) => !e.resolved).length;

  const handleExportCsv = () => {
    const header = ['Kode Booking', 'Tamu', 'Nominal', 'Jenis', 'Waktu', 'Status'];
    const rows = cases.map((c) => [
      c.bookingCode,
      c.guestName,
      String(c.proofAmount),
      c.badgeType,
      c.submittedAt,
      c.status,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'verifikasi-pembayaran-voss.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Data verifikasi pembayaran diekspor ke CSV.');
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    onRejectCase(selectedCase, rejectReason, rejectNotes);
    setRejectModalOpen(false);
    setRejectNotes('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Keuangan / Verifikasi Pembayaran
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Verifikasi Pembayaran
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Periksa bukti QRIS yang diunggah tamu, cocokkan nominal, lalu terima atau tolak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]">
            Finance · Rina Kartika
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] h-9"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Strip: Maksimal 1 kartu gradient */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-[#0B2A6F] via-[#1342A3] to-[#1D4ED8] text-white shadow-[0_2px_10px_rgba(12,34,88,0.08)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-100">
            Menunggu verifikasi
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular mt-2">
            {formatRupiahNoSpace(pendingAmountTotal)}
          </div>
          <div className="text-xs text-blue-100 mt-1.5">
            {pendingCases.length} bukti · menunggu keputusan
          </div>
        </div>

        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Cocok hari ini
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#0B1F4B] mt-2">
            {historyRows.filter((h) => h.result === 'Diterima').length} pembayaran
          </div>
          <div className="text-xs text-[#047857] font-mono-tabular font-semibold mt-1.5">
            Rp2.585.246
          </div>
        </div>

        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Unmatched
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#B45309] mt-2">
            {unresolvedCount} event
          </div>
          <div className="text-xs text-[#647DA6] mt-1.5">
            perlu dicocokkan
          </div>
        </div>

        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Total hari ini
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#0B1F4B] mt-2">
            Rp6.985.861
          </div>
          <div className="text-xs text-[#047857] font-semibold mt-1.5">
            ledger vs mutasi cocok
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="bg-white border border-[#E0E9F6] rounded-2xl p-2 shadow-[0_2px_10px_rgba(12,34,88,0.04)] inline-flex flex-wrap gap-1">
        {(
          [
            { id: 'waiting', label: 'Menunggu verifikasi', count: pendingCases.length },
            { id: 'history', label: 'Riwayat', count: historyRows.length },
            { id: 'reconcile', label: 'Rekonsiliasi' },
            { id: 'unmatched', label: 'Unmatched', count: unresolvedCount },
          ] as const
        ).map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#344B73] hover:text-[#0B1F4B]'
              }`}
            >
              <span>{t.label}</span>
              {'count' in t && t.count !== undefined && (
                <span
                  className={`font-mono-tabular text-[11px] ${
                    active ? 'text-blue-100' : 'text-[#647DA6]'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Menunggu verifikasi */}
      {activeTab === 'waiting' && (
        <>
          {pendingCases.length === 0 ? (
            <div className="bg-white border border-[#E0E9F6] rounded-2xl p-10 text-center space-y-2 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Semua bukti pembayaran sudah ditinjau
              </h2>
              <p className="text-xs text-[#647DA6]">
                Lihat daftar keputusan di tab Riwayat atau pantau mutasi di Rekonsiliasi.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-5 items-start">
              {/* Kiri: Daftar kartu */}
              <div className="space-y-3">
                {pendingCases.map((c) => {
                  const isSel = selectedCase?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedId(c.id)}
                      className={`w-full text-left rounded-2xl p-4 transition-colors shadow-[0_2px_10px_rgba(12,34,88,0.04)] ${
                        isSel
                          ? 'bg-[#F8FBFF] border-[1.5px] border-[#1D4ED8]'
                          : 'bg-white border border-[#E0E9F6] hover:border-[#93B8F3]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-mono-tabular font-bold bg-[#1D4ED8] text-white">
                            {c.bookingCode}
                          </span>
                          <span className="text-sm font-bold text-[#0B1F4B]">
                            {c.guestName}
                          </span>
                          <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                            {c.badgeType}
                          </span>
                        </div>
                        <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                          {c.status}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                        <div className="text-xs text-[#647DA6] space-y-0.5">
                          <div>
                            File:{' '}
                            <span className="font-mono-tabular font-semibold text-[#344B73]">
                              {c.proofFile}
                            </span>
                          </div>
                          <div>
                            {c.submittedAt} · {c.kavling}
                          </div>
                        </div>

                        <div className="font-mono-tabular text-lg font-extrabold text-[#0B1F4B]">
                          {formatRupiahNoSpace(c.proofAmount)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Kanan: Detail yang terpilih */}
              {selectedCase && (
                <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF4FC]">
                    <span className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-mono-tabular font-bold bg-[#1D4ED8] text-white">
                      {selectedCase.bookingCode}
                    </span>
                    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                      {selectedCase.status}
                    </span>
                  </div>

                  {/* Data tamu */}
                  <div className="bg-[#F4F8FD] border border-[#E0E9F6] rounded-xl p-3.5 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#647DA6]">Tamu</span>
                      <span className="font-bold text-[#0B1F4B]">
                        {selectedCase.guestName} ·{' '}
                        <span className="font-mono-tabular">{selectedCase.guestPhone}</span>
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#647DA6]">Kavling</span>
                      <span className="font-semibold text-[#1D4ED8]">
                        {selectedCase.kavling}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#647DA6]">Tanggal</span>
                      <span className="font-medium text-[#0B1F4B]">
                        {selectedCase.datesLabel}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#647DA6]">Paket</span>
                      <span className="font-medium text-[#0B1F4B] text-right">
                        {selectedCase.packageLabel}
                      </span>
                    </div>
                  </div>

                  {/* Ringkasan pembayaran */}
                  <div className="border border-[#E0E9F6] rounded-xl p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#647DA6]">Total tagihan</span>
                      <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                        {formatRupiahNoSpace(selectedCase.totalBill)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#647DA6]">Kode unik</span>
                      <span className="font-mono-tabular text-[#0B1F4B]">
                        Rp{selectedCase.uniqueCode}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#647DA6]">Nominal harus dibayar</span>
                      <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                        {formatRupiahNoSpace(selectedCase.expectedAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#647DA6]">Dibayar menurut bukti</span>
                      <span className="font-mono-tabular font-bold text-[#0B1F4B]">
                        {formatRupiahNoSpace(selectedCase.proofAmount)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#EEF4FC] flex items-center justify-between">
                      <span className="text-[#647DA6]">Selisih</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular font-bold text-[#047857]">
                          {formatRupiahNoSpace(
                            Math.abs(selectedCase.expectedAmount - selectedCase.proofAmount)
                          )}
                        </span>
                        <span className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                          Cocok
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bukti SVG thumbnail */}
                  <div className="border border-[#E0E9F6] rounded-xl p-3 bg-[#F8FBFF] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-white border border-[#DCE7F5] flex items-center justify-center shrink-0">
                        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
                          <rect x="6" y="4" width="24" height="28" rx="3" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
                          <line x1="10" y1="11" x2="26" y2="11" stroke="#1D4ED8" strokeWidth="1.5" strokeLinecap="round" />
                          <line x1="10" y1="17" x2="22" y2="17" stroke="#93B8F3" strokeWidth="1.5" strokeLinecap="round" />
                          <circle cx="24" cy="24" r="4" fill="#059669" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-xs font-bold text-[#0B1F4B] truncate">
                          <FileImage className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" strokeWidth={1.8} />
                          <span className="truncate font-mono-tabular">
                            {selectedCase.proofFile}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#647DA6]">
                          Bukti QRIS · {selectedCase.badgeType}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFullImageModalOpen(true)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] shrink-0"
                    >
                      Lihat penuh
                    </button>
                  </div>

                  {/* Timeline singkat */}
                  <div className="space-y-2 border-l border-[#DCE7F5] pl-3.5 ml-1 text-xs">
                    <div>
                      <div className="font-semibold text-[#0B1F4B]">Bukti diunggah</div>
                      <div className="text-[11px] text-[#647DA6] font-mono-tabular">
                        {selectedCase.submittedAt}
                      </div>
                    </div>
                    <div>
                      <div className="font-semibold text-[#0B1F4B]">Reservasi dibuat</div>
                      <div className="text-[11px] text-[#647DA6] font-mono-tabular">
                        16 Jun · 09:05
                      </div>
                    </div>
                  </div>

                  {/* Footer aksi */}
                  <div className="pt-3 border-t border-[#EEF4FC] space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onAcceptCase(selectedCase)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                      >
                        <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />
                        <span>Terima pembayaran</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectModalOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2]"
                      >
                        <XCircle className="w-4 h-4" strokeWidth={1.8} />
                        <span>Tolak</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRequestReupload(selectedCase)}
                      className="w-full py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                    >
                      Minta bukti ulang
                    </button>
                  </div>
                </aside>
              )}
            </div>
          )}
        </>
      )}

      {/* Tab 2: Riwayat */}
      {activeTab === 'history' && (
        <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Waktu
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Kode booking
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Tamu
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                    Nominal
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Hasil
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Petugas
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
                {historyRows.map((h) => (
                  <tr key={h.id} className="hover:bg-[#F8FBFF]">
                    <td className="px-4 py-3 font-mono-tabular text-xs text-[#647DA6]">
                      {h.time}
                    </td>
                    <td className="px-4 py-3 font-mono-tabular font-bold text-[#1D4ED8]">
                      {h.bookingCode}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0B1F4B]">
                      {h.guestName}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-[#0B1F4B]">
                      {formatRupiahNoSpace(h.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          h.result === 'Diterima'
                            ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                            : 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                        }`}
                      >
                        {h.result}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#344B73]">{h.officer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 3: Rekonsiliasi */}
      {activeTab === 'reconcile' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-bold text-[#0B1F4B]">16 Jun 2026</span>
              <span className="text-[#647DA6]">
                Ledger{' '}
                <strong className="font-mono-tabular text-[#0B1F4B]">
                  Rp6.985.861
                </strong>
              </span>
              <span className="text-[#647DA6]">
                Mutasi bank{' '}
                <strong className="font-mono-tabular text-[#0B1F4B]">
                  Rp6.985.861
                </strong>
              </span>
              <span className="text-[#647DA6]">
                Selisih{' '}
                <strong className="font-mono-tabular text-[#047857]">Rp0</strong>
              </span>
              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                Cocok
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToast('File mutasi bank siap diimpor untuk rekonsiliasi.')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
            >
              <Upload className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Impor mutasi</span>
            </button>
          </div>

          <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Tanggal
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                    Ledger
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                    Mutasi
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                    Selisih
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Status
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
                {reconciliationRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8FBFF]">
                    <td className="px-4 py-3 font-mono-tabular font-semibold text-[#0B1F4B]">
                      {row.date}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular">
                      {formatRupiahNoSpace(row.ledgerAmount)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular">
                      {formatRupiahNoSpace(row.bankAmount)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                      {formatRupiahNoSpace(row.diffAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          row.status === 'Cocok'
                            ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                            : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.status === 'Selisih' ? (
                        <button
                          type="button"
                          onClick={() =>
                            onToast(`Menelusuri selisih mutasi tanggal ${row.date}.`)
                          }
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE]"
                        >
                          Telusuri
                        </button>
                      ) : (
                        <span className="text-xs text-[#647DA6]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {/* Tab 4: Unmatched */}
      {activeTab === 'unmatched' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unmatchedEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-[#1D4ED8]">
                    {ev.id} · {ev.channel}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      ev.resolved
                        ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                        : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                    }`}
                  >
                    {ev.resolved || 'Perlu pencocokan'}
                  </span>
                </div>

                <div className="text-xl font-extrabold font-mono-tabular text-[#0B1F4B]">
                  {formatRupiahNoSpace(ev.amount)}
                </div>
                <div className="text-xs text-[#647DA6]">
                  <span className="font-mono-tabular">{ev.time}</span> · {ev.reason}
                </div>

                {!ev.resolved && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onResolveUnmatched(ev.id, 'Dicocokkan manual')}
                      className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                    >
                      Cocokkan manual
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolveUnmatched(ev.id, 'Penyesuaian')}
                      className="px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                    >
                      Tandai penyesuaian
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] px-4 py-3 text-xs text-[#1D4ED8] font-medium">
            Unmatched = event pembayaran yang belum bisa ditautkan ke booking. Selesaikan dengan alasan; semua tindakan masuk audit.
          </div>
        </div>
      )}

      {/* Modal Tolak */}
      {rejectModalOpen && selectedCase && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmReject}
            className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md p-5 shadow-[0_6px_20px_rgba(12,34,88,0.14)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Tolak bukti {selectedCase.bookingCode}
              </h2>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                Alasan penolakan
              </label>
              {['Nominal tidak cocok', 'Bukti tidak jelas', 'Bukan bukti QRIS'].map(
                (r) => (
                  <label
                    key={r}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                      rejectReason === r
                        ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                        : 'bg-white border-[#DCE7F5] text-[#0B1F4B]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="rejectReason"
                      checked={rejectReason === r}
                      onChange={() => setRejectReason(r)}
                    />
                    <span>{r}</span>
                  </label>
                )
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                Catatan untuk tamu (opsional)
              </label>
              <textarea
                rows={2}
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                placeholder="Tambahkan keterangan singkat..."
                className="w-full rounded-lg border border-[#DCE7F5] p-2.5 text-xs text-[#0F1E3D]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#DC2626] text-white hover:bg-[#B91C1C]"
              >
                Konfirmasi tolak
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Lihat Penuh Bukti */}
      {fullImageModalOpen && selectedCase && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md p-5 shadow-[0_6px_20px_rgba(12,34,88,0.16)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="font-mono-tabular text-xs font-bold text-[#0B1F4B]">
                {selectedCase.proofFile}
              </div>
              <button
                type="button"
                onClick={() => setFullImageModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div className="rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] p-6 flex flex-col items-center text-center space-y-3">
              <svg width="180" height="220" viewBox="0 0 180 220" fill="none">
                <rect x="8" y="8" width="164" height="204" rx="10" fill="#FFFFFF" stroke="#DCE7F5" strokeWidth="1.5" />
                <rect x="28" y="26" width="124" height="24" rx="4" fill="#EFF6FF" />
                <text x="90" y="42" textAnchor="middle" fill="#1D4ED8" fontSize="10" fontWeight="bold">
                  BUKTI TRANSFER QRIS
                </text>
                <text x="90" y="82" textAnchor="middle" fill="#0B1F4B" fontSize="16" fontWeight="bold">
                  {formatRupiahNoSpace(selectedCase.proofAmount)}
                </text>
                <line x1="28" y1="104" x2="152" y2="104" stroke="#EEF4FC" strokeWidth="1.5" />
                <text x="28" y="126" fill="#647DA6" fontSize="9">Merchant: LEMBAYUNG PINUS</text>
                <text x="28" y="144" fill="#647DA6" fontSize="9">Kode: {selectedCase.bookingCode}</text>
                <text x="28" y="162" fill="#647DA6" fontSize="9">Waktu: {selectedCase.submittedAt}</text>
                <rect x="52" y="178" width="76" height="20" rx="6" fill="#ECFDF5" stroke="#A7F3D0" />
                <text x="90" y="191" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="bold">
                  BERHASIL
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 19 — LAPORAN
========================================================= */
interface LaporanViewProps {
  reservations: Reservation[];
  onToast: (msg: string) => void;
}

export const LaporanView: React.FC<LaporanViewProps> = ({
  reservations,
  onToast,
}) => {
  const [rangeFilter, setRangeFilter] = React.useState('1–16 Jun 2026');
  const [outletFilter, setOutletFilter] = React.useState('Cikole');
  const maxTrend = Math.max(...REVENUE_TREND_7D.map((d) => d.value));

  const handleExport = () => {
    const csv = [
      ['Metrik', 'Nilai'],
      ['Pendapatan', '17200369'],
      ['Booking', String(reservations.length)],
      ['Tamu', '24'],
      ['Okupansi', '62%'],
    ]
      .map((r) => r.join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-lembayung-pinus.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Laporan pendapatan dan okupansi diekspor ke CSV.');
  };

  const perKavlingRows = [
    { name: 'Pinus 01', nights: 18, rev: 4860000, occ: '70%' },
    { name: 'Pinus 02', nights: 14, rev: 3780000, occ: '62%' },
    { name: 'Cemara 03', nights: 12, rev: 2760000, occ: '55%' },
    { name: 'Ground A', nights: 0, rev: 0, occ: '0%' },
  ];

  const perPackageRows = [
    { name: 'Paket Tenda Lengkap', bookings: 4, rev: 4200000 },
    { name: 'Paket Glamping', bookings: 2, rev: 2100000 },
    { name: 'Bawa Tenda Sendiri', bookings: 4, rev: 1800000 },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Keuangan / Laporan
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Laporan
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Ringkasan pendapatan, okupansi, dan sumber booking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={rangeFilter}
            onChange={(e) => setRangeFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#344B73]"
          >
            <option value="1–16 Jun 2026">1–16 Jun 2026</option>
            <option value="Mei 2026">Mei 2026</option>
          </select>
          <select
            value={outletFilter}
            onChange={(e) => setOutletFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#344B73]"
          >
            <option value="Cikole">Cikole</option>
          </select>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] h-9"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Kartu KPI Putih (tanpa gradient) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Pendapatan
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#0B1F4B] mt-2">
            Rp17.200.369
          </div>
        </div>
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Booking
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#1D4ED8] mt-2">
            10
          </div>
        </div>
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Tamu
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#0B1F4B] mt-2">
            24
          </div>
        </div>
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Okupansi
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#047857] mt-2">
            62%
          </div>
        </div>
      </section>

      {/* Grafik */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5">
        <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1F4B]">
              Pendapatan harian · 10–16 Jun
            </h2>
            <span className="text-xs text-[#647DA6]">{outletFilter}</span>
          </div>

          <div className="h-[190px] flex items-end justify-between gap-2.5 pt-4">
            {REVENUE_TREND_7D.map((d) => {
              const hPct = Math.round((d.value / maxTrend) * 100);
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-[11px] font-mono-tabular font-semibold text-[#647DA6]">
                    {d.label}
                  </div>
                  <div className="w-full h-[126px] flex items-end justify-center">
                    <div
                      className={`w-full max-w-[38px] rounded-t-md ${
                        d.isToday ? 'bg-[#1D4ED8]' : 'bg-[#DBEAFE]'
                      }`}
                      style={{ height: `${hPct}%` }}
                    />
                  </div>
                  <div
                    className={`text-xs font-mono-tabular font-bold ${
                      d.isToday ? 'text-[#1D4ED8]' : 'text-[#344B73]'
                    }`}
                  >
                    {d.day} Jun
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
          <h2 className="text-base font-bold text-[#0B1F4B]">Sumber booking</h2>
          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#0B1F4B]">Public</span>
                <span className="font-mono-tabular text-[#1D4ED8]">6 (60%)</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#EEF4FC] overflow-hidden">
                <div className="h-full bg-[#1D4ED8] rounded-full w-[60%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#0B1F4B]">Front Office</span>
                <span className="font-mono-tabular text-[#0B235A]">4 (40%)</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#EEF4FC] overflow-hidden">
                <div className="h-full bg-[#0B235A] rounded-full w-[40%]" />
              </div>
            </div>
          </div>
          <p className="text-xs text-[#647DA6] pt-2 border-t border-[#EEF4FC]">
            Total 10 booking tercatat selama periode {rangeFilter}.
          </p>
        </section>
      </div>

      {/* Tabel Per Kavling & Per Paket */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EEF4FC]">
            <h2 className="text-base font-bold text-[#0B1F4B]">Per kavling</h2>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Kavling
                </th>
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                  Malam terisi
                </th>
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                  Pendapatan
                </th>
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                  Okupansi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {perKavlingRows.map((k) => (
                <tr key={k.name} className="hover:bg-[#F8FBFF]">
                  <td className="px-4 py-3 font-semibold text-[#0B1F4B]">{k.name}</td>
                  <td className="px-4 py-3 text-right font-mono-tabular">{k.nights}</td>
                  <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                    {formatRupiahNoSpace(k.rev)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular text-[#1D4ED8] font-bold">
                    {k.occ}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EEF4FC]">
            <h2 className="text-base font-bold text-[#0B1F4B]">Per paket</h2>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Paket
                </th>
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                  Booking
                </th>
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                  Pendapatan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {perPackageRows.map((p) => (
                <tr key={p.name} className="hover:bg-[#F8FBFF]">
                  <td className="px-4 py-3 font-semibold text-[#0B1F4B]">{p.name}</td>
                  <td className="px-4 py-3 text-right font-mono-tabular">{p.bookings}</td>
                  <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                    {formatRupiahNoSpace(p.rev)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};

/* =========================================================
   PROMPT 21 — PELANGGAN
========================================================= */
interface PelangganViewProps {
  reservations: Reservation[];
}

export const PelangganView: React.FC<PelangganViewProps> = ({ reservations }) => {
  const [search, setSearch] = React.useState('');
  const [selectedName, setSelectedName] = React.useState<string | null>(null);

  const customers = React.useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        phone: string;
        bookings: Reservation[];
        totalSpend: number;
        latestDate: string;
        status: string;
      }
    >();
    reservations.forEach((r) => {
      const existing = map.get(r.guestName);
      if (existing) {
        existing.bookings.push(r);
        existing.totalSpend += r.totalAmount;
        if (r.checkInDate > existing.latestDate) {
          existing.latestDate = r.checkInDate;
        }
      } else {
        map.set(r.guestName, {
          name: r.guestName,
          phone: r.guestPhone,
          bookings: [r],
          totalSpend: r.totalAmount,
          latestDate: r.checkInDate,
          status: r.status === 'Dibatalkan' ? 'Dibatalkan' : 'Aktif',
        });
      }
    });
    return Array.from(map.values());
  }, [reservations]);

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${c.name} ${c.phone}`.toLowerCase().includes(q);
  });

  const selected = selectedName
    ? customers.find((c) => c.name === selectedName) || null
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Lainnya / Pelanggan
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Pelanggan
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Daftar tamu yang pernah booking di outlet ini.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau nomor HP..."
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white pl-9 pr-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </div>

      <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Nama
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  No. HP
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                  Booking
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                  Total belanja
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Terakhir menginap
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {filtered.map((c) => (
                <tr
                  key={c.name}
                  onClick={() => setSelectedName(c.name)}
                  className="hover:bg-[#F8FBFF] cursor-pointer"
                >
                  <td className="px-4 py-3 font-semibold text-[#0B1F4B]">{c.name}</td>
                  <td className="px-4 py-3 font-mono-tabular text-[#344B73]">
                    {c.phone}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular">
                    {c.bookings.length}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-[#0B1F4B]">
                    {formatRupiahNoSpace(c.totalSpend)}
                  </td>
                  <td className="px-4 py-3 font-mono-tabular text-[#344B73]">
                    {formatShortIdDate(c.latestDate, true)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        c.status === 'Aktif'
                          ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                          : 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/35 flex justify-end">
          <div className="bg-white w-full max-w-[420px] h-full border-l border-[#E0E9F6] rounded-l-[20px] shadow-[0_6px_24px_rgba(12,34,88,0.14)] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0B1F4B]">
                  {selected.name}
                </h2>
                <div className="text-xs font-mono-tabular text-[#647DA6]">
                  {selected.phone}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedName(null)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="bg-[#F4F8FD] border border-[#E0E9F6] rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Email</span>
                  <span className="font-mono-tabular text-[#0B1F4B]">
                    {selected.name.toLowerCase().replace(/\s+/g, '.')}@email.id
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Total booking</span>
                  <span className="font-mono-tabular font-bold text-[#0B1F4B]">
                    {selected.bookings.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Total belanja</span>
                  <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                    {formatRupiahNoSpace(selected.totalSpend)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Catatan</span>
                  <span className="text-[#344B73] text-right">
                    {selected.bookings[0]?.notes || 'Tidak ada catatan'}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-2">
                  Riwayat booking
                </div>
                <div className="space-y-2">
                  {selected.bookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl border border-[#E0E9F6] bg-white flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-mono-tabular font-bold text-[#1D4ED8]">
                          {b.bookingCode}
                        </div>
                        <div className="text-[#344B73] mt-0.5">
                          {formatShortIdDate(b.checkInDate, true)} · {b.kavling}
                        </div>
                      </div>
                      <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3 text-xs text-[#B45309]">
                Data KTP tidak ditampilkan penuh dan hanya untuk peran berwenang.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 22 — AUDIT LOG
========================================================= */
interface AuditLogViewProps {
  logs: AuditLogEntry[];
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ logs }) => {
  const [actorFilter, setActorFilter] = React.useState('Semua');
  const [entityFilter, setEntityFilter] = React.useState('Semua');
  const [dateFilter, setDateFilter] = React.useState('Semua');
  const [search, setSearch] = React.useState('');

  const filtered = logs.filter((l) => {
    if (actorFilter !== 'Semua' && l.actor !== actorFilter) return false;
    if (entityFilter === 'Reservasi' && !l.entity.startsWith('LP-')) return false;
    if (entityFilter === 'Refund' && !l.entity.startsWith('RF-')) return false;
    if (
      entityFilter === 'Kavling' &&
      (l.entity.startsWith('LP-') || l.entity.startsWith('RF-'))
    )
      return false;
    if (dateFilter !== 'Semua' && !l.time.startsWith(dateFilter)) return false;

    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${l.actor} ${l.action} ${l.entity} ${l.reason}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Lainnya / Audit Log
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Audit Log
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Catatan siapa, kapan, apa, sebelum/sesudah, dan alasan.
          </p>
        </div>
      </div>

      {/* Filter */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select
          value={actorFilter}
          onChange={(e) => setActorFilter(e.target.value)}
          className="h-10 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#344B73]"
        >
          <option value="Semua">Semua aktor</option>
          <option value="Adi Pratama">Adi Pratama</option>
          <option value="Rina Kartika">Rina Kartika</option>
        </select>

        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="h-10 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#344B73]"
        >
          <option value="Semua">Semua entitas</option>
          <option value="Reservasi">Reservasi</option>
          <option value="Refund">Refund</option>
          <option value="Kavling">Kavling &amp; Harga</option>
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="h-10 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#344B73]"
        >
          <option value="Semua">14–16 Jun 2026</option>
          <option value="16 Jun 2026">16 Jun 2026</option>
          <option value="15 Jun 2026">15 Jun 2026</option>
          <option value="14 Jun 2026">14 Jun 2026</option>
        </select>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari entitas atau alasan..."
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white pl-9 pr-3 text-xs text-[#0F1E3D]"
          />
        </div>
      </section>

      <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Waktu
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Aktor
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Aksi
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Entitas
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Sebelum → Sesudah
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Alasan
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-[#F8FBFF]">
                  <td className="px-4 py-3 font-mono-tabular text-xs text-[#647DA6] whitespace-nowrap">
                    {l.time}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#0B1F4B] whitespace-nowrap">
                    {l.actor}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                      {l.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono-tabular font-bold text-[#0B1F4B] whitespace-nowrap">
                    {l.entity}
                  </td>
                  <td className="px-4 py-3 font-mono-tabular text-xs text-[#344B73]">
                    {l.beforeAfter}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#344B73]">{l.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] px-4 py-3 flex items-center gap-2 text-xs text-[#344B73]">
        <ShieldAlert className="w-4 h-4 text-[#1D4ED8] shrink-0" strokeWidth={1.8} />
        <span>Audit log tidak dapat dihapus pengguna biasa; akses dibatasi.</span>
      </div>
    </div>
  );
};
