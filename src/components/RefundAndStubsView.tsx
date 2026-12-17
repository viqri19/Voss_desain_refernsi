import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  Package,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { formatRupiahNoSpace } from '../data/reservations';
import {
  AdminScreen,
  RefundRequest,
  RefundStatus,
} from '../types/reservation';

interface RefundViewProps {
  refundQueue: RefundRequest[];
  onApproveFirst: (id: string) => void;
  onApproveSecond: (id: string) => void;
  onRequestMoreData: (id: string) => void;
  onMarkDataComplete: (id: string) => void;
  onRejectRefund: (id: string) => void;
  onRecordTransfer: (
    id: string,
    payload: { transferDate: string; transferRef: string; proofFile: string }
  ) => void;
  onMarkDone: (id: string) => void;
  onExportCsv: () => void;
}

type RefundTabFilter = 'semua' | RefundStatus;

const REFUND_STATUS_BADGE: Record<RefundStatus, string> = {
  'Perlu ditinjau': 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]',
  'Butuh approval 2': 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]',
  'Menunggu data': 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]',
  Disetujui: 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]',
  'Sudah ditransfer': 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]',
  Selesai: 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]',
  Ditolak: 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
};

export const RefundView: React.FC<RefundViewProps> = ({
  refundQueue,
  onApproveFirst,
  onApproveSecond,
  onRequestMoreData,
  onMarkDataComplete,
  onRejectRefund,
  onRecordTransfer,
  onMarkDone,
  onExportCsv,
}) => {
  const [activeTab, setActiveTab] = React.useState<RefundTabFilter>('semua');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedRefundId, setSelectedRefundId] = React.useState<string | null>(
    null
  );

  // Drawer local states
  const [showFullBank, setShowFullBank] = React.useState(false);
  const [transferDate, setTransferDate] = React.useState('2026-06-16');
  const [transferRef, setTransferRef] = React.useState('TRF-BRI-1606-041');
  const [transferProof, setTransferProof] = React.useState(
    'bukti-transfer-hendra.pdf'
  );

  const selectedRefund = selectedRefundId
    ? refundQueue.find((r) => r.id === selectedRefundId) || null
    : null;

  React.useEffect(() => {
    setShowFullBank(false);
  }, [selectedRefundId]);

  // KPI computations matching §5.4
  const needReviewList = refundQueue.filter(
    (r) => r.status === 'Perlu ditinjau'
  );
  const needSecondList = refundQueue.filter(
    (r) => r.status === 'Butuh approval 2'
  );
  const approvedList = refundQueue.filter((r) => r.status === 'Disetujui');

  const activeTotalList = [
    ...needReviewList,
    ...needSecondList,
    ...approvedList,
  ];
  const activeTotalSum = activeTotalList.reduce((sum, r) => sum + r.amount, 0);
  const reviewSum = needReviewList.reduce((sum, r) => sum + r.amount, 0);
  const secondSum = needSecondList.reduce((sum, r) => sum + r.amount, 0);
  const approvedSum = approvedList.reduce((sum, r) => sum + r.amount, 0);

  const tabs: { id: RefundTabFilter; label: string }[] = [
    { id: 'semua', label: 'Semua' },
    { id: 'Perlu ditinjau', label: 'Perlu ditinjau' },
    { id: 'Butuh approval 2', label: 'Approval 2' },
    { id: 'Menunggu data', label: 'Menunggu data' },
    { id: 'Disetujui', label: 'Disetujui' },
    { id: 'Sudah ditransfer', label: 'Ditransfer' },
    { id: 'Selesai', label: 'Selesai' },
    { id: 'Ditolak', label: 'Ditolak' },
  ];

  const filtered = React.useMemo(() => {
    return refundQueue.filter((r) => {
      if (activeTab !== 'semua' && r.status !== activeTab) return false;
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const hay = `${r.id} ${r.bookingCode} ${r.guestName} ${r.bankName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [refundQueue, activeTab, searchQuery]);

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRefund || !transferRef.trim()) return;
    onRecordTransfer(selectedRefund.id, {
      transferDate,
      transferRef: transferRef.trim(),
      proofFile: transferProof.trim() || 'bukti-transfer-manual.pdf',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Keuangan
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Antrean Refund
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Tinjau pengajuan refund, catat keputusan finance, dan unggah bukti
            transfer manual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]">
            Finance · Rina Kartika
          </span>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors h-9"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Strip (4 kartu) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Kartu utama navy gradient */}
        <div className="rounded-2xl p-5 bg-gradient-to-br from-[#0B2A6F] via-[#1342A3] to-[#1D4ED8] text-white shadow-[0_2px_10px_rgba(12,34,88,0.12)] flex flex-col justify-between">
          <div className="text-xs font-medium text-blue-100">
            Total refund aktif
          </div>
          <div className="text-xl font-bold font-mono-tabular mt-2">
            {formatRupiahNoSpace(activeTotalSum)}
          </div>
          <div className="text-xs text-blue-100/90 mt-1">
            {activeTotalList.length} kasus menunggu keputusan
          </div>
        </div>

        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between">
          <div className="text-xs font-medium text-[#647DA6]">
            Perlu ditinjau
          </div>
          <div className="text-xl font-bold text-[#B45309] font-mono-tabular mt-2">
            {needReviewList.length} kasus
          </div>
          <div className="text-xs font-mono-tabular text-[#344B73] mt-1">
            {formatRupiahNoSpace(reviewSum)}
          </div>
        </div>

        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between">
          <div className="text-xs font-medium text-[#647DA6]">
            Butuh approval 2
          </div>
          <div className="text-xl font-bold text-[#1D4ED8] font-mono-tabular mt-2">
            {needSecondList.length} kasus
          </div>
          <div className="text-xs font-mono-tabular text-[#344B73] mt-1">
            {formatRupiahNoSpace(secondSum)}
          </div>
        </div>

        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between">
          <div className="text-xs font-medium text-[#647DA6]">Disetujui</div>
          <div className="text-xl font-bold text-[#0B1F4B] font-mono-tabular mt-2">
            {approvedList.length} kasus
          </div>
          <div className="text-xs font-mono-tabular text-[#344B73] mt-1">
            {formatRupiahNoSpace(approvedSum)}
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5]">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const count =
              tab.id === 'semua'
                ? refundQueue.length
                : refundQueue.filter((r) => r.status === tab.id).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#344B73] hover:text-[#0B1F4B]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    active ? 'text-blue-100' : 'text-[#647DA6]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID refund, kode booking, nama..."
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white pl-9 pr-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </section>

      {/* Daftar Kasus */}
      <section className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E0E9F6] rounded-2xl p-8 text-center text-xs text-[#647DA6]">
            Tidak ada kasus refund yang sesuai filter.
          </div>
        ) : (
          filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] hover:border-[#93B8F3] hover:shadow-[0_6px_18px_rgba(29,78,216,0.09)] transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-[#1D4ED8] bg-[#EFF6FF] border border-[#C7DDFC] px-2 py-0.5 rounded-md">
                    {item.id}
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-[#344B73]">
                    {item.bookingCode}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      REFUND_STATUS_BADGE[item.status]
                    }`}
                  >
                    {item.status}
                  </span>
                  {item.bankChanged && (
                    <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                      <AlertTriangle className="w-3 h-3" strokeWidth={1.8} />
                      Rekening berubah
                    </span>
                  )}
                  {item.requiresSecond &&
                    item.status === 'Butuh approval 2' && (
                      <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium bg-[#F4F8FE] text-[#344B73] border border-[#DCE7F5]">
                        Approval 1 selesai
                      </span>
                    )}
                </div>

                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h2 className="text-sm font-bold text-[#0B1F4B]">
                    {item.guestName}
                  </h2>
                  <span className="text-xs text-[#647DA6]">
                    {item.reason} · {item.policy}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#647DA6]">
                  <span>
                    SLA:{' '}
                    <strong className="text-[#344B73] font-medium">
                      {item.slaDate}
                    </strong>
                  </span>
                  <span className="font-mono-tabular">
                    {item.bankAccountMasked}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#EEF4FC]">
                <div className="lg:text-right">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#647DA6] font-semibold">
                    Nominal refund
                  </div>
                  <div className="text-lg font-bold font-mono-tabular text-[#0B1F4B]">
                    {formatRupiahNoSpace(item.amount)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRefundId(item.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors h-9"
                >
                  <span>Tinjau</span>
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {/* Drawer Detail Refund (420px kanan, rounded-l-[20px], tanpa blur) */}
      {selectedRefund && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/35 flex justify-end">
          <div className="bg-white w-full max-w-[420px] h-full border-l border-[#E0E9F6] rounded-l-[20px] shadow-[0_6px_24px_rgba(12,34,88,0.14)] flex flex-col overflow-hidden">
            {/* Header Drawer */}
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="font-mono-tabular text-xs font-bold bg-[#1D4ED8] text-white px-2.5 py-1 rounded-md">
                  {selectedRefund.id}
                </span>
                <span className="font-mono-tabular text-xs font-semibold text-[#344B73]">
                  {selectedRefund.bookingCode}
                </span>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    REFUND_STATUS_BADGE[selectedRefund.status]
                  }`}
                >
                  {selectedRefund.status}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRefundId(null)}
                aria-label="Tutup drawer refund"
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            {/* Isi Drawer */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Ringkasan */}
              <div className="space-y-3">
                <div>
                  <h2 className="text-base font-bold text-[#0B1F4B]">
                    {selectedRefund.guestName}
                  </h2>
                  <p className="text-xs font-mono-tabular text-[#647DA6]">
                    {selectedRefund.guestPhoneMasked}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#E0E9F6] space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-[#647DA6]">
                      Nominal refund
                    </span>
                    <span className="text-xl font-bold font-mono-tabular text-[#0B1F4B]">
                      {formatRupiahNoSpace(selectedRefund.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#647DA6]">Total dibayar tamu</span>
                    <span className="font-mono-tabular font-semibold text-[#344B73]">
                      {formatRupiahNoSpace(selectedRefund.totalPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#647DA6]">Kode unik</span>
                    <span className="font-mono-tabular font-semibold text-[#344B73]">
                      Rp{selectedRefund.uniqueCode}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#DCE7F5] space-y-1 text-xs">
                    <div className="flex justify-between gap-3">
                      <span className="text-[#647DA6]">Alasan</span>
                      <span className="font-semibold text-[#0B1F4B] text-right">
                        {selectedRefund.reason}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#647DA6]">Kebijakan</span>
                      <span className="font-medium text-[#344B73] text-right">
                        {selectedRefund.policy}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#647DA6]">Batas SLA</span>
                      <span className="font-semibold text-[#1D4ED8]">
                        {selectedRefund.slaDate}
                      </span>
                    </div>
                  </div>
                </div>

                {selectedRefund.amount > 1000000 && (
                  <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] text-xs text-[#1D4ED8]">
                    Aturan finance: nominal di atas Rp1.000.000 memerlukan dua
                    persetujuan sebelum transfer manual.
                  </div>
                )}
              </div>

              {/* Rekening Tujuan */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                  Rekening tujuan
                </div>
                <div className="border border-[#E0E9F6] rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Bank</span>
                    <span className="font-bold text-[#0B1F4B]">
                      {selectedRefund.bankName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#647DA6]">Nomor rekening</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                        {showFullBank
                          ? selectedRefund.bankAccountFull
                          : selectedRefund.bankAccountMasked}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowFullBank((p) => !p)}
                        aria-label={
                          showFullBank
                            ? 'Sembunyikan nomor rekening'
                            : 'Lihat nomor rekening penuh'
                        }
                        className="w-6 h-6 rounded-md border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] flex items-center justify-center"
                      >
                        {showFullBank ? (
                          <EyeOff className="w-3.5 h-3.5" strokeWidth={1.8} />
                        ) : (
                          <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Nama pemilik</span>
                    <span className="font-semibold text-[#0B1F4B]">
                      {selectedRefund.bankOwnerName}
                    </span>
                  </div>
                </div>

                {selectedRefund.bankChanged && (
                  <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-2.5 text-xs text-[#B45309]">
                    <AlertTriangle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      strokeWidth={1.8}
                    />
                    <span>
                      Rekening tujuan berbeda dari nama pemesan. Minta bukti
                      rekening atau surat kuasa.
                    </span>
                  </div>
                )}
              </div>

              {/* Info Transfer jika Sudah ditransfer / Selesai */}
              {selectedRefund.transferRef && (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                    Catatan transfer manual
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-1.5 text-xs text-[#047857]">
                    <div className="flex justify-between">
                      <span>Tanggal transfer</span>
                      <span className="font-semibold">
                        {selectedRefund.transferDate}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Referensi bank</span>
                      <span className="font-mono-tabular font-bold">
                        {selectedRefund.transferRef}
                      </span>
                    </div>
                    {selectedRefund.transferProofFile && (
                      <div className="flex items-center gap-1.5 pt-1 font-semibold">
                        <FileText className="w-3.5 h-3.5" strokeWidth={1.8} />
                        <span>{selectedRefund.transferProofFile}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Form Catat Transfer Manual jika status Disetujui */}
              {selectedRefund.status === 'Disetujui' && (
                <form
                  id="manual-transfer-form"
                  onSubmit={handleTransferSubmit}
                  className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE7F5] space-y-3"
                >
                  <div className="text-xs font-bold text-[#0B1F4B]">
                    Catat transfer manual
                  </div>
                  <p className="text-[11px] text-[#647DA6]">
                    Transfer dilakukan di luar aplikasi melalui m-banking/IBB.
                    Catat bukti di bawah setelah dana terkirim.
                  </p>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#344B73] mb-1">
                      Tanggal transfer
                    </label>
                    <input
                      type="date"
                      required
                      value={transferDate}
                      onChange={(e) => setTransferDate(e.target.value)}
                      className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs text-[#0F1E3D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#344B73] mb-1">
                      Referensi bank
                    </label>
                    <input
                      type="text"
                      required
                      value={transferRef}
                      onChange={(e) => setTransferRef(e.target.value)}
                      placeholder="TRF-..."
                      className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs font-mono-tabular text-[#0F1E3D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#344B73] mb-1">
                      Nama file bukti transfer
                    </label>
                    <label className="flex items-center justify-between gap-2 h-9 px-2.5 rounded-lg border border-dashed border-[#B9D0F2] bg-white text-xs text-[#344B73] cursor-pointer">
                      <span className="truncate font-mono-tabular">
                        {transferProof}
                      </span>
                      <Upload className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" strokeWidth={1.8} />
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setTransferProof(f.name);
                        }}
                      />
                    </label>
                  </div>
                </form>
              )}

              {/* Riwayat Approval (Timeline Vertikal) */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                  Riwayat approval
                </div>
                <div className="space-y-3 border-l border-[#DCE7F5] pl-4 ml-1.5">
                  {selectedRefund.approvalTimeline.map((entry) => (
                    <div key={entry.id} className="text-xs">
                      <div className="font-bold text-[#0B1F4B]">
                        {entry.actor}{' '}
                        <span className="font-normal text-[#647DA6]">
                          · {entry.role}
                        </span>
                      </div>
                      <div className="text-[#344B73] mt-0.5">{entry.action}</div>
                      <div className="text-[11px] text-[#647DA6] mt-0.5">
                        {entry.time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Aksi sesuai Status */}
            <div className="p-4 border-t border-[#EEF4FC] bg-[#F4F8FD]">
              {selectedRefund.status === 'Perlu ditinjau' && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onApproveFirst(selectedRefund.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Setujui</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestMoreData(selectedRefund.id)}
                    className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
                  >
                    Minta data tambahan
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectRefund(selectedRefund.id)}
                    className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2]"
                  >
                    Tolak
                  </button>
                </div>
              )}

              {selectedRefund.status === 'Butuh approval 2' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onApproveSecond(selectedRefund.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Beri approval 2</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectRefund(selectedRefund.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2]"
                  >
                    <XCircle className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Tolak</span>
                  </button>
                </div>
              )}

              {selectedRefund.status === 'Menunggu data' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onMarkDataComplete(selectedRefund.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Tandai data lengkap</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectRefund(selectedRefund.id)}
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2]"
                  >
                    Tolak
                  </button>
                </div>
              )}

              {selectedRefund.status === 'Disetujui' && (
                <button
                  type="submit"
                  form="manual-transfer-form"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />
                  <span>Simpan transfer</span>
                </button>
              )}

              {selectedRefund.status === 'Sudah ditransfer' && (
                <button
                  type="button"
                  onClick={() => onMarkDone(selectedRefund.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857]"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />
                  <span>Tandai selesai</span>
                </button>
              )}

              {(selectedRefund.status === 'Selesai' ||
                selectedRefund.status === 'Ditolak') && (
                <div className="text-center text-xs text-[#647DA6] py-1">
                  Kasus ditutup ({selectedRefund.status.toLowerCase()}). Hanya
                  riwayat yang tersedia.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface ComingSoonViewProps {
  screen: Exclude<
    AdminScreen,
    'dashboard' | 'reservasi' | 'scan_qr' | 'refund'
  >;
  onNavigateScreen: (screen: AdminScreen) => void;
}

const COMING_SOON_INFO: Record<
  ComingSoonViewProps['screen'],
  {
    title: string;
    subtitle: string;
    description: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }
> = {
  kasir: {
    title: 'Kasir POS',
    subtitle: 'Operasional · Segera hadir',
    description:
      'Modul kasir terpadu untuk penjualan perlengkapan camping, makanan/minuman, dan sewa alat tambahan di pos Lembayung Pinus.',
    icon: CreditCard,
  },
  stok: {
    title: 'Stok & Gudang',
    subtitle: 'Operasional · Segera hadir',
    description:
      'Pemantauan inventori tenda, matras, sleeping bag, kayu bakar, dan perlengkapan dapur antar kavling.',
    icon: Package,
  },
  verifikasi: {
    title: 'Verifikasi Pembayaran',
    subtitle: 'Keuangan · Segera hadir',
    description:
      'Konsolidasi mutasi transfer bank dan QRIS otomatis. Untuk saat ini, verifikasi bukti transfer dilakukan langsung di menu Reservasi.',
    icon: ShieldCheck,
  },
  laporan: {
    title: 'Laporan Keuangan',
    subtitle: 'Keuangan · Segera hadir',
    description:
      'Rekapitulasi pendapatan harian, okupansi per zona kavling, dan ekspor laporan kas bulanan.',
    icon: BarChart3,
  },
  pengaturan: {
    title: 'Pengaturan Outlet',
    subtitle: 'Lainnya · Segera hadir',
    description:
      'Konfigurasi harga kavling, jam check-in/check-out, integrasi WhatsApp gateway (GOWA), serta hak akses staf outlet.',
    icon: Settings,
  },
};

export const ComingSoonView: React.FC<ComingSoonViewProps> = ({
  screen,
  onNavigateScreen,
}) => {
  const info = COMING_SOON_INFO[screen];
  const Icon = info.icon;

  return (
    <div className="max-w-2xl bg-white border border-[#E0E9F6] rounded-2xl p-6 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
      <div className="flex items-start gap-3.5">
        <span className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" strokeWidth={1.8} />
        </span>
        <div>
          <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
            {info.subtitle}
          </span>
          <h1 className="text-xl font-extrabold text-[#0B1F4B] mt-2">
            {info.title}
          </h1>
          <p className="text-sm text-[#344B73] mt-1 leading-relaxed">
            {info.description}
          </p>
        </div>
      </div>

      <div className="pt-3 border-t border-[#EEF4FC] flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onNavigateScreen('dashboard')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Ke Dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigateScreen('reservasi')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
        >
          <ReceiptText className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Buka Reservasi</span>
        </button>
      </div>
    </div>
  );
};
