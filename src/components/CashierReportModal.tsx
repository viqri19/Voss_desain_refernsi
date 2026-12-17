import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Printer,
  RotateCcw,
  X,
} from 'lucide-react';
import { formatRupiahNoSpace } from '../data/reservations';
import { CashierShiftState } from '../types/reservation';
import { downloadPdfDocument, PdfLine } from '../utils/exportReports';

type ReportKind = 'X' | 'Z';
type OutputKind = 'pdf' | 'thermal';

interface CashierReportModalProps {
  shift: CashierShiftState;
  onUpdateOpeningCash: (amount: number) => void;
  onPrintZReport: () => void;
  onToast: (msg: string) => void;
  onClose: () => void;
}

interface ComputedShiftMetrics {
  totalRevenue: number;
  totalCash: number;
  totalQrisTransfer: number;
  totalDiscount: number;
  transactionCount: number;
  openingCash: number;
  cashOut: number;
  expectedDrawerCash: number;
  transactions: CashierShiftState['transactions'];
}

function computeMetrics(shift: CashierShiftState): ComputedShiftMetrics {
  const totalCash = shift.transactions
    .filter((t) => t.method === 'cash')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalQrisTransfer = shift.transactions
    .filter((t) => t.method === 'qris_transfer')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalRevenue = totalCash + totalQrisTransfer;
  const totalDiscount = shift.transactions.reduce(
    (sum, t) => sum + t.discount,
    0
  );
  const expectedDrawerCash = Math.max(
    0,
    shift.openingCash + totalCash - shift.cashOut
  );

  return {
    totalRevenue,
    totalCash,
    totalQrisTransfer,
    totalDiscount,
    transactionCount: shift.transactions.length,
    openingCash: shift.openingCash,
    cashOut: shift.cashOut,
    expectedDrawerCash,
    transactions: shift.transactions,
  };
}

function padPair(left: string, right: string, width = 34): string {
  const spaceCount = Math.max(1, width - left.length - right.length);
  return `${left}${' '.repeat(spaceCount)}${right}`;
}

export const CashierReportModal: React.FC<CashierReportModalProps> = ({
  shift,
  onUpdateOpeningCash,
  onPrintZReport,
  onToast,
  onClose,
}) => {
  const [reportKind, setReportKind] = React.useState<ReportKind>('X');
  const [outputKind, setOutputKind] = React.useState<OutputKind>('pdf');
  const [closedSnapshot, setClosedSnapshot] =
    React.useState<ComputedShiftMetrics | null>(null);

  const liveMetrics = React.useMemo(() => computeMetrics(shift), [shift]);
  const displayedMetrics =
    reportKind === 'Z' && closedSnapshot ? closedSnapshot : liveMetrics;

  const isZJustClosed = reportKind === 'Z' && closedSnapshot !== null;
  const isShiftEmpty =
    liveMetrics.transactionCount === 0 && liveMetrics.openingCash === 0;

  const buildPdfLines = (
    kind: ReportKind,
    format: OutputKind,
    m: ComputedShiftMetrics
  ): PdfLine[] => {
    const title =
      kind === 'Z'
        ? 'Z-REPORT / LAPORAN PENUTUPAN KASIR'
        : 'X-REPORT / LAPORAN SEMENTARA';

    if (format === 'thermal') {
      const divider = '----------------------------------';
      const lines: PdfLine[] = [
        { text: 'LEMBAYUNG PINUS - CIKOLE', size: 10, bold: true, mono: true },
        { text: 'VOSS Front Office Kasir', size: 8, mono: true, gapAfter: 4 },
        { text: divider, size: 8, mono: true },
        { text: title, size: 8, bold: true, mono: true },
        {
          text: padPair('Tanggal', shift.shiftDate),
          size: 8,
          mono: true,
        },
        {
          text: padPair('Kasir', shift.cashierName),
          size: 8,
          mono: true,
        },
        {
          text: padPair('Status', kind === 'Z' ? 'TUTUP SHIFT (RESET 0)' : 'SEMENTARA'),
          size: 8,
          mono: true,
        },
        { text: divider, size: 8, mono: true },
        {
          text: padPair('Total Pendapatan', formatRupiahNoSpace(m.totalRevenue)),
          size: 8,
          bold: true,
          mono: true,
        },
        {
          text: padPair('Total Cash', formatRupiahNoSpace(m.totalCash)),
          size: 8,
          mono: true,
        },
        {
          text: padPair(
            'Total QRIS/Trf',
            formatRupiahNoSpace(m.totalQrisTransfer)
          ),
          size: 8,
          mono: true,
        },
        {
          text: padPair('Total Diskon', formatRupiahNoSpace(m.totalDiscount)),
          size: 8,
          mono: true,
        },
        {
          text: padPair('Jml Transaksi', `${m.transactionCount} trx`),
          size: 8,
          mono: true,
        },
        { text: divider, size: 8, mono: true },
        {
          text: padPair('Modal Awal Laci', formatRupiahNoSpace(m.openingCash)),
          size: 8,
          mono: true,
        },
        {
          text: padPair('Kas Masuk Tunai', formatRupiahNoSpace(m.totalCash)),
          size: 8,
          mono: true,
        },
        {
          text: padPair('Kas Keluar', formatRupiahNoSpace(m.cashOut)),
          size: 8,
          mono: true,
        },
        {
          text: padPair(
            'SISA UANG LACI',
            formatRupiahNoSpace(m.expectedDrawerCash)
          ),
          size: 9,
          bold: true,
          mono: true,
        },
        { text: divider, size: 8, mono: true, gapAfter: 4 },
        {
          text:
            kind === 'Z'
              ? 'Data shift di-reset ke 0 untuk besok.'
              : 'X-Report: data tidak di-reset.',
          size: 8,
          mono: true,
        },
      ];
      return lines;
    }

    const lines: PdfLine[] = [
      { text: 'LEMBAYUNG PINUS - CIKOLE', size: 15, bold: true, gapAfter: 2 },
      {
        text: `${title} (${shift.shiftDate})`,
        size: 12,
        bold: true,
        gapAfter: 6,
      },
      {
        text: `Kasir: ${shift.cashierName}   |   Jenis: ${
          kind === 'Z'
            ? 'Penutupan Kasir (Reset ke 0)'
            : 'Laporan Sementara (Tanpa Reset)'
        }`,
        size: 10,
        gapAfter: 10,
      },
      { text: 'RINGKASAN PENDAPATAN & LACI KASIR', size: 11, bold: true, gapAfter: 4 },
      {
        text: `Total Pendapatan Hari Ini     : ${formatRupiahNoSpace(m.totalRevenue)}`,
        size: 10,
        bold: true,
        mono: true,
      },
      {
        text: `Total Cash / Tunai            : ${formatRupiahNoSpace(m.totalCash)}`,
        size: 10,
        mono: true,
      },
      {
        text: `Total QRIS / Transfer         : ${formatRupiahNoSpace(m.totalQrisTransfer)}`,
        size: 10,
        mono: true,
      },
      {
        text: `Total Diskon / Voucher        : ${formatRupiahNoSpace(m.totalDiscount)}`,
        size: 10,
        mono: true,
      },
      {
        text: `Jumlah Transaksi              : ${m.transactionCount} transaksi`,
        size: 10,
        mono: true,
        gapAfter: 6,
      },
      {
        text: `Modal Awal Laci               : ${formatRupiahNoSpace(m.openingCash)}`,
        size: 10,
        mono: true,
      },
      {
        text: `Uang di Laci Harusnya Sisa    : ${formatRupiahNoSpace(m.expectedDrawerCash)}`,
        size: 11,
        bold: true,
        mono: true,
        gapAfter: 10,
      },
      { text: 'DAFTAR TRANSAKSI SHIFT', size: 11, bold: true, gapAfter: 4 },
    ];

    if (m.transactions.length === 0) {
      lines.push({
        text: '(Tidak ada transaksi aktif pada shift ini)',
        size: 10,
        mono: true,
      });
    } else {
      m.transactions.forEach((t, i) => {
        lines.push({
          text: `${i + 1}. ${t.bookingCode} | ${t.guestName} | ${
            t.method === 'cash' ? 'Cash' : 'QRIS/Trf'
          } | ${formatRupiahNoSpace(t.amount)}`,
          size: 9,
          mono: true,
        });
      });
    }

    lines.push({
      text:
        kind === 'Z'
          ? 'Catatan: Z-Report dicetak, data shift kasir otomatis di-reset ke 0.'
          : 'Catatan: X-Report bersifat sementara, data kasir tetap berjalan.',
      size: 9,
      gapAfter: 4,
    });

    return lines;
  };

  const handleAction = (mode: 'download' | 'print') => {
    const metricsToPrint = liveMetrics;
    const prefix = reportKind === 'Z' ? 'z-report' : 'x-report';
    const suffix = outputKind === 'thermal' ? 'termal' : 'a4';

    if (mode === 'download') {
      downloadPdfDocument({
        filename: `${prefix}-${suffix}-lembayung-pinus.pdf`,
        pageSize: outputKind === 'thermal' ? 'thermal' : 'a4',
        lines: buildPdfLines(reportKind, outputKind, metricsToPrint),
      });
    } else {
      window.print();
    }

    if (reportKind === 'Z') {
      setClosedSnapshot(metricsToPrint);
      onPrintZReport();
      onToast(
        `Z-Report (${
          outputKind === 'thermal' ? 'Print Termal' : 'PDF'
        }) dicetak. Data shift hari ini di-reset ke 0.`
      );
    } else {
      onToast(
        `X-Report (${
          outputKind === 'thermal' ? 'Print Termal' : 'PDF'
        }) diproses. Data kasir tidak di-reset.`
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-3xl shadow-[0_8px_24px_rgba(12,34,88,0.16)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-base font-bold text-[#0B1F4B]">
              Cetak Laporan Kasir (X-Report &amp; Z-Report)
            </h2>
            <p className="text-xs text-[#647DA6] mt-0.5">
              Pilih jenis laporan sementara (X) atau penutupan shift (Z) dalam
              format PDF atau Print Termal.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal laporan kasir"
            className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Controls Bar */}
        <div className="px-5 py-3 bg-[#F4F8FD] border-b border-[#E0E9F6] flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Switch X / Z */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-[#DCE7F5] gap-1">
            <button
              type="button"
              onClick={() => setReportKind('X')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                reportKind === 'X'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#344B73] hover:text-[#0B1F4B]'
              }`}
            >
              X-Report (Sementara)
            </button>
            <button
              type="button"
              onClick={() => setReportKind('Z')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                reportKind === 'Z'
                  ? 'bg-[#0B235A] text-white'
                  : 'text-[#344B73] hover:text-[#0B1F4B]'
              }`}
            >
              Z-Report (Tutup Kasir)
            </button>
          </div>

          {/* Switch PDF / Print Termal */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-[#DCE7F5] gap-1">
            <button
              type="button"
              onClick={() => setOutputKind('pdf')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                outputKind === 'pdf'
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                  : 'text-[#344B73] border border-transparent hover:text-[#0B1F4B]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>PDF (A4)</span>
            </button>
            <button
              type="button"
              onClick={() => setOutputKind('thermal')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                outputKind === 'thermal'
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                  : 'text-[#344B73] border border-transparent hover:text-[#0B1F4B]'
              }`}
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Print Termal</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Banner info X vs Z */}
          {reportKind === 'X' ? (
            <div className="rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] px-4 py-3 flex items-start gap-2.5 text-xs text-[#1E40AF]">
              <CheckCircle2
                className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5"
                strokeWidth={1.8}
              />
              <div>
                <span className="font-bold">X-Report (Laporan Sementara):</span>{' '}
                Untuk mengecek pendapatan shift di tengah hari tanpa menutup
                toko. Data transaksi dan uang laci{' '}
                <strong className="font-semibold">tidak di-reset</strong>.
                {shift.lastZClosedAt && (
                  <span className="block mt-1 text-[11px] text-[#344B73]">
                    Shift sebelumnya sudah ditutup ({shift.lastZClosedAt}). Angka
                    di bawah adalah posisi kasir saat ini.
                  </span>
                )}
              </div>
            </div>
          ) : isZJustClosed ? (
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex items-start gap-2.5 text-xs text-[#047857]">
              <RotateCcw className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.8} />
              <div>
                <span className="font-bold">
                  Z-Report selesai dicetak &amp; data shift telah di-reset ke 0!
                </span>{' '}
                Pratinjau di bawah adalah arsip penutupan yang baru saja
                dicetak. Jika Anda membuka X-Report sekarang, seluruh angka
                sudah menjadi Rp0 untuk shift berikutnya.
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 flex items-start gap-2.5 text-xs text-[#B45309]">
              <AlertTriangle
                className="w-4 h-4 shrink-0 mt-0.5"
                strokeWidth={1.8}
              />
              <div>
                <span className="font-bold">
                  Z-Report (Laporan Penutupan Kasir):
                </span>{' '}
                Dicetak sore/malam saat tutup kasir. Setelah PDF atau Print
                Termal dijalankan, seluruh angka pendapatan, diskon, transaksi,
                dan laci hari ini otomatis{' '}
                <strong className="font-semibold">di-reset menjadi 0</strong>{' '}
                (Z = Zero).
              </div>
            </div>
          )}

          {/* Input Modal Awal Laci (sebelum reset) */}
          {!isZJustClosed && !isShiftEmpty && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
              <div className="text-xs text-[#344B73]">
                <span className="font-semibold text-[#0B1F4B]">
                  Modal awal laci kasir
                </span>{' '}
                (untuk menghitung sisa uang tunai di laci)
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono-tabular text-[#647DA6]">
                  Rp
                </span>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={shift.openingCash}
                  onChange={(e) =>
                    onUpdateOpeningCash(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="h-8 w-36 rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs font-mono-tabular font-semibold text-[#0B1F4B] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Preview Sheet (#voss-print-sheet untuk window.print()) */}
          {outputKind === 'pdf' ? (
            <div
              id="voss-print-sheet"
              className="bg-white border border-[#DCE7F5] rounded-2xl p-6 space-y-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#EEF4FC]">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                    Lembayung Pinus · Cikole
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0B1F4B] mt-0.5">
                    {reportKind === 'Z'
                      ? 'Z-Report — Laporan Penutupan Kasir'
                      : 'X-Report — Laporan Sementara Kasir'}
                  </h3>
                  <div className="text-xs text-[#647DA6] mt-0.5">
                    Tanggal: {shift.shiftDate} · Kasir: {shift.cashierName}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-mono-tabular font-bold border ${
                    reportKind === 'Z'
                      ? 'bg-[#0B235A] text-white border-[#0B235A]'
                      : 'bg-[#EFF6FF] text-[#1D4ED8] border-[#C7DDFC]'
                  }`}
                >
                  {reportKind === 'Z' ? 'Z-REPORT · PENUTUPAN' : 'X-REPORT · SEMENTARA'}
                </span>
              </div>

              {/* Ringkasan Angka Utama */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
                  <div className="text-[11px] font-semibold text-[#647DA6]">
                    Total pendapatan hari ini
                  </div>
                  <div className="text-base font-extrabold font-mono-tabular text-[#0B1F4B] mt-1">
                    {formatRupiahNoSpace(displayedMetrics.totalRevenue)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
                  <div className="text-[11px] font-semibold text-[#647DA6]">
                    Total Cash / Tunai
                  </div>
                  <div className="text-base font-bold font-mono-tabular text-[#047857] mt-1">
                    {formatRupiahNoSpace(displayedMetrics.totalCash)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
                  <div className="text-[11px] font-semibold text-[#647DA6]">
                    Total QRIS / Transfer
                  </div>
                  <div className="text-base font-bold font-mono-tabular text-[#1D4ED8] mt-1">
                    {formatRupiahNoSpace(displayedMetrics.totalQrisTransfer)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#E0E9F6]">
                  <div className="text-[11px] font-semibold text-[#647DA6]">
                    Total diskon
                  </div>
                  <div className="text-sm font-bold font-mono-tabular text-[#B45309] mt-1">
                    {formatRupiahNoSpace(displayedMetrics.totalDiscount)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#E0E9F6]">
                  <div className="text-[11px] font-semibold text-[#647DA6]">
                    Jumlah transaksi
                  </div>
                  <div className="text-sm font-bold font-mono-tabular text-[#0B1F4B] mt-1">
                    {displayedMetrics.transactionCount} transaksi
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#C7DDFC]">
                  <div className="text-[11px] font-semibold text-[#1D4ED8]">
                    Uang di laci harusnya sisa
                  </div>
                  <div className="text-base font-extrabold font-mono-tabular text-[#0B1F4B] mt-1">
                    {formatRupiahNoSpace(displayedMetrics.expectedDrawerCash)}
                  </div>
                </div>
              </div>

              {/* Perhitungan Laci */}
              <div className="rounded-xl border border-[#E0E9F6] p-4 space-y-2 text-xs">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Rekonsiliasi Laci Tunai
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Modal awal laci</span>
                  <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                    {formatRupiahNoSpace(displayedMetrics.openingCash)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Penerimaan tunai (Cash)</span>
                  <span className="font-mono-tabular font-semibold text-[#047857]">
                    +{formatRupiahNoSpace(displayedMetrics.totalCash)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Kas keluar / refund tunai</span>
                  <span className="font-mono-tabular font-semibold text-[#B91C1C]">
                    -{formatRupiahNoSpace(displayedMetrics.cashOut)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#EEF4FC] flex justify-between font-bold text-[#0B1F4B]">
                  <span>Uang di laci harusnya sisa</span>
                  <span className="font-mono-tabular text-[#1D4ED8]">
                    {formatRupiahNoSpace(displayedMetrics.expectedDrawerCash)}
                  </span>
                </div>
              </div>

              {/* Daftar Transaksi */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-2">
                  Rincian Transaksi Shift ({displayedMetrics.transactions.length})
                </div>
                {displayedMetrics.transactions.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] text-xs text-[#647DA6] text-center">
                    Belum ada transaksi aktif (angka shift = 0).
                  </div>
                ) : (
                  <div className="border border-[#E0E9F6] rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6] text-[#647DA6]">
                          <th className="px-3 py-2 font-semibold">Kode</th>
                          <th className="px-3 py-2 font-semibold">Tamu</th>
                          <th className="px-3 py-2 font-semibold">Metode</th>
                          <th className="px-3 py-2 font-semibold text-right">
                            Diskon
                          </th>
                          <th className="px-3 py-2 font-semibold text-right">
                            Nominal
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF4FC]">
                        {displayedMetrics.transactions.map((t) => (
                          <tr key={t.id}>
                            <td className="px-3 py-2 font-mono-tabular font-bold text-[#1D4ED8]">
                              {t.bookingCode}
                            </td>
                            <td className="px-3 py-2 text-[#0B1F4B]">
                              {t.guestName}
                            </td>
                            <td className="px-3 py-2 text-[#344B73]">
                              {t.method === 'cash' ? 'Cash' : 'QRIS / Transfer'}
                            </td>
                            <td className="px-3 py-2 text-right font-mono-tabular text-[#647DA6]">
                              {formatRupiahNoSpace(t.discount)}
                            </td>
                            <td className="px-3 py-2 text-right font-mono-tabular font-semibold text-[#0B1F4B]">
                              {formatRupiahNoSpace(t.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Preview Struk Termal 80mm */
            <div className="flex justify-center">
              <div
                id="voss-print-sheet"
                className="w-full max-w-[320px] bg-white border border-[#DCE7F5] rounded-xl p-5 font-mono-tabular text-[11px] text-[#0F1E3D] space-y-2.5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]"
              >
                <div className="text-center space-y-0.5">
                  <div className="text-xs font-bold text-[#0B1F4B]">
                    LEMBAYUNG PINUS - CIKOLE
                  </div>
                  <div className="text-[10px] text-[#647DA6]">
                    VOSS Front Office Kasir (80mm)
                  </div>
                </div>

                <div className="border-t border-dashed border-[#CBD8EC] my-2" />

                <div className="text-center font-bold text-[#0B1F4B]">
                  {reportKind === 'Z'
                    ? 'Z-REPORT / PENUTUPAN KASIR'
                    : 'X-REPORT / LAPORAN SEMENTARA'}
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Tanggal</span>
                    <span>{shift.shiftDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Kasir</span>
                    <span>{shift.cashierName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Status</span>
                    <span className="font-bold">
                      {reportKind === 'Z' ? 'TUTUP (RESET 0)' : 'SEMENTARA'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-dashed border-[#CBD8EC] my-2" />

                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-[#0B1F4B]">
                    <span>TOTAL PENDAPATAN</span>
                    <span>{formatRupiahNoSpace(displayedMetrics.totalRevenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Cash</span>
                    <span>{formatRupiahNoSpace(displayedMetrics.totalCash)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total QRIS/Trf</span>
                    <span>
                      {formatRupiahNoSpace(displayedMetrics.totalQrisTransfer)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Diskon</span>
                    <span>
                      {formatRupiahNoSpace(displayedMetrics.totalDiscount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Jml Transaksi</span>
                    <span>{displayedMetrics.transactionCount} trx</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-[#CBD8EC] my-2" />

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Modal Awal Laci</span>
                    <span>{formatRupiahNoSpace(displayedMetrics.openingCash)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cash Masuk</span>
                    <span>{formatRupiahNoSpace(displayedMetrics.totalCash)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Kas Keluar</span>
                    <span>{formatRupiahNoSpace(displayedMetrics.cashOut)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#0B1F4B] pt-1 border-t border-dashed border-[#CBD8EC]">
                    <span>SISA UANG LACI</span>
                    <span>
                      {formatRupiahNoSpace(displayedMetrics.expectedDrawerCash)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-dashed border-[#CBD8EC] my-2" />

                <div className="text-center text-[10px] text-[#647DA6] leading-relaxed">
                  {reportKind === 'Z'
                    ? 'Sekali dicetak, angka shift di-reset jadi 0.'
                    : 'Laporan sementara, data kasir tidak di-reset.'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-[#EEF4FC] bg-[#F4F8FD] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
          >
            Tutup
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleAction('print')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#0B1F4B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>
                {outputKind === 'thermal'
                  ? `Print Termal (${reportKind}-Report)`
                  : `Cetak (${reportKind}-Report)`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleAction('download')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white ${
                reportKind === 'Z'
                  ? 'bg-[#0B235A] hover:bg-[#123788]'
                  : 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
              }`}
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>
                {outputKind === 'thermal'
                  ? `Unduh PDF Struk Termal (${reportKind})`
                  : `Unduh PDF (${reportKind}-Report)`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
