import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  QrCode,
  ScanLine,
  Search,
  XCircle,
} from 'lucide-react';
import {
  formatRupiahNoSpace,
  formatShortIdDate,
  getRemainingAmount,
  TODAY_ISO,
} from '../data/reservations';
import { Reservation } from '../types/reservation';

interface ScanActivityItem {
  id: string;
  guestName: string;
  bookingCode: string;
  kavling: string;
  time: string;
  action: 'Check-in' | 'Check-out';
}

interface ScanQrViewProps {
  reservations: Reservation[];
  waitingCount: number;
  recentActivities: ScanActivityItem[];
  onConfirmCheckIn: (r: Reservation) => void;
  onAcceptPaymentAndCheckIn: (r: Reservation) => void;
  onNavigateToReservasi: () => void;
}

type ScanPanelState =
  | { kind: 'empty' }
  | { kind: 'found'; bookingId: string }
  | { kind: 'success'; bookingCode: string; guestName: string; kavling: string }
  | { kind: 'not_found'; queryCode: string };

export const ScanQrView: React.FC<ScanQrViewProps> = ({
  reservations,
  waitingCount,
  recentActivities,
  onConfirmCheckIn,
  onAcceptPaymentAndCheckIn,
  onNavigateToReservasi,
}) => {
  const [isScanning, setIsScanning] = React.useState(false);
  const [manualCode, setManualCode] = React.useState('');
  const [panelState, setPanelState] = React.useState<ScanPanelState>({
    kind: 'empty',
  });

  const scanTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (scanTimerRef.current) {
        window.clearTimeout(scanTimerRef.current);
      }
    };
  }, []);

  const lookupCode = React.useCallback(
    (raw: string) => {
      const clean = raw.trim().toUpperCase();
      if (!clean) return;
      const found = reservations.find(
        (r) =>
          r.bookingCode.toUpperCase() === clean ||
          r.qrisCode.toUpperCase() === clean
      );
      if (found) {
        setPanelState({ kind: 'found', bookingId: found.id });
      } else {
        setPanelState({ kind: 'not_found', queryCode: clean });
      }
    },
    [reservations]
  );

  const handleStartCameraScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    scanTimerRef.current = window.setTimeout(() => {
      setIsScanning(false);
      setManualCode('LP-2406-029');
      lookupCode('LP-2406-029');
    }, 1500);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupCode(manualCode);
  };

  const activeFoundReservation =
    panelState.kind === 'found'
      ? reservations.find((r) => r.id === panelState.bookingId) || null
      : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Operasional
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Scan QR &amp; Check-in
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Pindai e-tiket tamu, pastikan pembayaran lunas, lalu konfirmasi
            check-in.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]">
            Pos Cikole · Sesi pagi
          </span>
          <span className="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] font-mono-tabular">
            {waitingCount} tamu menunggu
          </span>
        </div>
      </div>

      {/* Grid 2 Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Kiri: Kartu Pindai e-tiket */}
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Pindai e-tiket
              </h2>
              <p className="text-xs text-[#647DA6] mt-0.5">
                Arahkan QR tamu ke kamera, atau masukkan kode manual di bawah.
              </p>
            </div>
            <span className="inline-flex items-center rounded-md px-2 py-1 text-[11px] font-semibold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] whitespace-nowrap shrink-0">
              Kamera siap
            </span>
          </div>

          {/* Area scan terang */}
          <div className="bg-[#F4F8FE] border border-dashed border-[#B9D0F2] rounded-2xl h-[280px] flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <div className="relative w-[180px] h-[180px] flex flex-col items-center justify-center text-center px-3">
              {/* 4 Sudut Bingkai Scan Biru Solid #1D4ED8 */}
              <span className="absolute top-0 left-0 w-6 h-6 border-t-[3px] border-l-[3px] border-[#1D4ED8] rounded-tl-md" />
              <span className="absolute top-0 right-0 w-6 h-6 border-t-[3px] border-r-[3px] border-[#1D4ED8] rounded-tr-md" />
              <span className="absolute bottom-0 left-0 w-6 h-6 border-b-[3px] border-l-[3px] border-[#1D4ED8] rounded-bl-md" />
              <span className="absolute bottom-0 right-0 w-6 h-6 border-b-[3px] border-r-[3px] border-[#1D4ED8] rounded-br-md" />

              {isScanning && (
                <div className="absolute inset-x-3 top-0 h-0.5 bg-[#1D4ED8] animate-scan-beam" />
              )}

              <QrCode
                className="w-10 h-10 text-[#1D4ED8] mb-2.5"
                strokeWidth={1.8}
              />
              <div className="text-xs font-bold text-[#0B1F4B]">
                {isScanning ? 'Mencari QR tiket…' : 'Area scan QR'}
              </div>
              <div className="text-[11px] text-[#647DA6] mt-1 leading-snug">
                QR akan terbaca otomatis saat kamera aktif
              </div>
            </div>
          </div>

          {/* Tombol utama lebar penuh */}
          <button
            type="button"
            onClick={handleStartCameraScan}
            disabled={isScanning}
            className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-75 transition-colors"
          >
            <Camera className="w-4 h-4" strokeWidth={1.8} />
            <span>
              {isScanning ? 'Memindai kamera...' : 'Mulai scan kamera'}
            </span>
          </button>

          {/* Pemisah */}
          <div className="flex items-center gap-3 text-[11px] text-[#647DA6]">
            <div className="flex-1 h-px bg-[#EEF4FC]" />
            <span>atau ketik manual</span>
            <div className="flex-1 h-px bg-[#EEF4FC]" />
          </div>

          {/* Input manual */}
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.8}
              />
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Masukkan kode booking (mis. LP-2406-029)"
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white pl-9 pr-3 text-sm font-mono-tabular text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] transition-colors shrink-0"
            >
              Cari
            </button>
          </form>

          {/* Baris kode demo */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#647DA6]">Coba kode demo:</span>
            {['LP-2406-029', 'LP-2406-032', 'LP-2406-027'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setManualCode(code);
                  lookupCode(code);
                }}
                className="px-2 py-1 rounded-md bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] font-mono-tabular text-[11px] font-semibold hover:bg-[#DBEAFE]"
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        {/* Kanan: Panel Hasil */}
        <div>
          {panelState.kind === 'empty' && (
            <div className="bg-white border border-[#E0E9F6] rounded-2xl p-6 shadow-[0_2px_10px_rgba(12,34,88,0.04)] min-h-[460px] flex flex-col justify-center items-center text-center">
              <span className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center mb-4">
                <ScanLine className="w-6 h-6" strokeWidth={1.8} />
              </span>
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Siap memindai tiket
              </h2>
              <p className="text-xs text-[#647DA6] max-w-sm mt-1">
                Aktifkan pemindai kamera atau ketik kode booking di sebelah kiri
                untuk menampilkan status reservasi tamu.
              </p>

              <div className="w-full max-w-sm mt-6 space-y-2.5 text-left">
                {[
                  'Pindai QR dari e-tiket tamu',
                  'Cocokkan nama dan kavling',
                  'Konfirmasi check-in jika sudah lunas',
                ].map((step, index) => (
                  <div
                    key={step}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]"
                  >
                    <span className="w-6 h-6 rounded-md bg-[#1D4ED8] text-white font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-xs font-semibold text-[#0B1F4B]">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {panelState.kind === 'found' && activeFoundReservation && (
            <div className="bg-white border border-[#E0E9F6] rounded-2xl p-6 shadow-[0_2px_10px_rgba(12,34,88,0.04)] min-h-[460px] flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#EEF4FC]">
                  <div>
                    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-mono-tabular font-bold bg-[#1D4ED8] text-white">
                      {activeFoundReservation.bookingCode}
                    </span>
                    <h2 className="text-lg font-bold text-[#0B1F4B] mt-2">
                      {activeFoundReservation.guestName}
                    </h2>
                    <p className="text-xs text-[#647DA6] font-mono-tabular">
                      {activeFoundReservation.guestPhone}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                      activeFoundReservation.status === 'Check-in'
                        ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                        : activeFoundReservation.status === 'Dibatalkan'
                        ? 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                        : 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                    }`}
                  >
                    {activeFoundReservation.status}
                  </span>
                </div>

                <div className="bg-[#F4F8FD] border border-[#E0E9F6] rounded-2xl p-4 space-y-2.5 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Kavling</span>
                    <span className="font-bold text-[#1D4ED8]">
                      {activeFoundReservation.kavling}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Tanggal</span>
                    <span className="font-semibold text-[#0B1F4B] tabular-nums">
                      {formatShortIdDate(activeFoundReservation.checkInDate)} →{' '}
                      {formatShortIdDate(
                        activeFoundReservation.checkOutDate,
                        true
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Jumlah tamu</span>
                    <span className="font-semibold text-[#0B1F4B]">
                      {activeFoundReservation.guestCount} orang
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#647DA6]">Status pembayaran</span>
                    <span
                      className={`font-semibold ${
                        getRemainingAmount(activeFoundReservation) === 0
                          ? 'text-[#047857]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {activeFoundReservation.paymentStatus} (
                      {getRemainingAmount(activeFoundReservation) === 0
                        ? formatRupiahNoSpace(activeFoundReservation.totalAmount)
                        : `Kurang ${formatRupiahNoSpace(
                            getRemainingAmount(activeFoundReservation)
                          )}`}
                      )
                    </span>
                  </div>
                </div>

                {activeFoundReservation.checkInDate > TODAY_ISO &&
                  activeFoundReservation.status !== 'Dibatalkan' && (
                    <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2.5 text-xs text-[#B91C1C]">
                      <XCircle
                        className="w-4 h-4 shrink-0 mt-0.5"
                        strokeWidth={1.8}
                      />
                      <div>
                        <div className="font-bold">Belum tanggal check-in</div>
                        <div className="mt-0.5">
                          Tiket dijadwalkan masuk pada{' '}
                          <span className="font-mono-tabular font-bold">
                            {formatShortIdDate(
                              activeFoundReservation.checkInDate,
                              true
                            )}
                          </span>
                          . Check-in ditolak sebelum tanggal kedatangan.
                        </div>
                      </div>
                    </div>
                  )}

                {getRemainingAmount(activeFoundReservation) > 0 && (
                  <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2.5 text-xs text-[#B91C1C]">
                    <AlertTriangle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      strokeWidth={1.8}
                    />
                    <div>
                      <div className="font-bold">Pembayaran belum lunas</div>
                      <div className="mt-0.5">
                        Masih ada sisa tagihan{' '}
                        <span className="font-mono-tabular font-bold">
                          {formatRupiahNoSpace(
                            getRemainingAmount(activeFoundReservation)
                          )}
                        </span>
                        . Harap selesaikan pelunasan sebelum tamu masuk kavling.
                      </div>
                    </div>
                  </div>
                )}

                {activeFoundReservation.status === 'Check-in' && (
                  <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#047857]">
                    Tamu ini sudah tercatat <strong>Check-in</strong>
                    {activeFoundReservation.checkedInAt
                      ? ` pada pukul ${activeFoundReservation.checkedInAt}`
                      : ''}
                    .
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#EEF4FC] flex flex-wrap items-center gap-2.5">
                {activeFoundReservation.checkInDate > TODAY_ISO ? null : getRemainingAmount(
                    activeFoundReservation
                  ) === 0 &&
                  activeFoundReservation.status !== 'Check-in' &&
                  activeFoundReservation.status !== 'Check-out' &&
                  activeFoundReservation.status !== 'Dibatalkan' ? (
                  <button
                    type="button"
                    onClick={() => {
                      onConfirmCheckIn(activeFoundReservation);
                      setPanelState({
                        kind: 'success',
                        bookingCode: activeFoundReservation.bookingCode,
                        guestName: activeFoundReservation.guestName,
                        kavling: activeFoundReservation.kavling,
                      });
                    }}
                    className="flex-1 h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857] transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />
                    <span>Konfirmasi check-in</span>
                  </button>
                ) : getRemainingAmount(activeFoundReservation) > 0 &&
                  activeFoundReservation.status !== 'Dibatalkan' ? (
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptPaymentAndCheckIn(activeFoundReservation);
                      setPanelState({
                        kind: 'success',
                        bookingCode: activeFoundReservation.bookingCode,
                        guestName: activeFoundReservation.guestName,
                        kavling: activeFoundReservation.kavling,
                      });
                    }}
                    className="flex-1 h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.8} />
                    <span>Lunasi &amp; check-in sekarang</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => {
                    setManualCode('');
                    setPanelState({ kind: 'empty' });
                  }}
                  className="h-10 px-4 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {panelState.kind === 'success' && (
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-6 min-h-[460px] flex flex-col items-center justify-center text-center space-y-4">
              <span className="w-12 h-12 rounded-2xl bg-white border border-[#A7F3D0] text-[#059669] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.8} />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#047857]">
                  Check-in berhasil
                </h2>
                <p className="text-sm font-semibold text-[#0B1F4B] mt-1">
                  {panelState.guestName} ·{' '}
                  <span className="font-mono-tabular">
                    {panelState.bookingCode}
                  </span>
                </p>
                <p className="text-xs text-[#047857] mt-1">
                  Kavling {panelState.kavling} resmi ditempati.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setManualCode('');
                  setPanelState({ kind: 'empty' });
                }}
                className="h-10 px-5 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857] transition-colors"
              >
                Scan tiket berikutnya
              </button>
            </div>
          )}

          {panelState.kind === 'not_found' && (
            <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-6 min-h-[460px] flex flex-col items-center justify-center text-center space-y-4">
              <span className="w-12 h-12 rounded-2xl bg-white border border-[#FECACA] text-[#DC2626] flex items-center justify-center">
                <XCircle className="w-6 h-6" strokeWidth={1.8} />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#B91C1C]">
                  Kode {panelState.queryCode} tidak terdaftar
                </h2>
                <p className="text-xs text-[#B91C1C]/90 max-w-xs mt-1">
                  Periksa kembali huruf/angka kode booking pada e-tiket tamu atau
                  cari melalui daftar reservasi.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setManualCode('');
                  setPanelState({ kind: 'empty' });
                }}
                className="h-10 px-5 rounded-lg text-xs font-semibold bg-white border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
              >
                Coba lagi
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bawah (2 kolom) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Kiri: Aktivitas terakhir */}
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <h2 className="text-base font-bold text-[#0B1F4B]">
            Aktivitas terakhir
          </h2>
          <div className="mt-3 divide-y divide-[#EEF4FC]">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="text-[#0B1F4B]">
                  <span className="font-semibold">{act.guestName}</span>
                  <span className="text-[#647DA6]"> · </span>
                  <span className="font-mono-tabular text-[#1D4ED8] font-semibold">
                    {act.bookingCode}
                  </span>
                  <span className="text-[#647DA6]"> · </span>
                  <span className="text-[#344B73]">{act.kavling}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-tabular text-[#647DA6]">
                    {act.time}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      act.action === 'Check-in'
                        ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                        : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                    }`}
                  >
                    {act.action}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Kanan: Panduan singkat di pos */}
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0B1F4B]">
              Panduan singkat di pos
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs text-[#344B73]">
              {[
                'Pastikan status pembayaran sudah lunas sebelum menyerahkan kunci kavling.',
                'Jika tamu masih memiliki sisa DP, proses pelunasan langsung lewat kasir atau tombol lunasi.',
                'Cocokkan jumlah tamu dan add-on perlengkapan (kayu bakar/BBQ) sebelum check-in.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5"
                    strokeWidth={1.8}
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-[#EEF4FC]">
            <button
              type="button"
              onClick={onNavigateToReservasi}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              <span>Buka daftar reservasi</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
