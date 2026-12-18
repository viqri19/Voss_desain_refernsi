import React from 'react';
import { Check, Printer, RefreshCw, X, Zap } from 'lucide-react';

export interface ThermalPrinterItem {
  id: string;
  name: string;
  location: string;
  connectionType: 'USB / POS-80' | 'Bluetooth BLE' | 'Network LAN (WiFi)';
  status: 'Terkedia' | 'Siap' | 'Sibuk' | 'Offline';
}

interface PrinterSelectionModalProps {
  connectedPrinterId: string | null;
  onSelectPrinter: (printer: ThermalPrinterItem) => void;
  onDisconnect: () => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const AVAILABLE_PRINTERS: ThermalPrinterItem[] = [
  {
    id: 'prn-pos80',
    name: 'POS-80 Thermal Receipt Printer',
    location: 'Pos Front Office Utama',
    connectionType: 'USB / POS-80',
    status: 'Siap',
  },
  {
    id: 'prn-epson',
    name: 'Epson TM-T82II Receipt',
    location: 'Pos Kasir & Tiketing',
    connectionType: 'Network LAN (WiFi)',
    status: 'Siap',
  },
  {
    id: 'prn-bt',
    name: 'Bluetooth Mobile Printer RPP02',
    location: 'Pos Patroli / Cek-in Lapangan',
    connectionType: 'Bluetooth BLE',
    status: 'Terkedia',
  },
];

export const PrinterSelectionModal: React.FC<PrinterSelectionModalProps> = ({
  connectedPrinterId,
  onSelectPrinter,
  onDisconnect,
  onClose,
  onToast,
}) => {
  const [scanning, setScanning] = React.useState(false);
  const [printers, setPrinters] =
    React.useState<ThermalPrinterItem[]>(AVAILABLE_PRINTERS);

  const handleScan = () => {
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      onToast('Pemindaian printer area Cikole selesai (3 ditemukan).');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-lg shadow-[0_8px_24px_rgba(12,34,88,0.16)] overflow-hidden flex flex-col">
        {/* Header Modal */}
        <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Printer className="w-4 h-4" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Koneksi Printer Termal
              </h2>
              <p className="text-xs text-[#647DA6]">
                Pilih perangkat printer di area kasir untuk cetak struk &amp; tiket.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal printer"
            className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
              Printer terdeteksi di area Cikole
            </span>
            <button
              type="button"
              disabled={scanning}
              onClick={handleScan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`}
                strokeWidth={1.8}
              />
              <span>{scanning ? 'Memindai...' : 'Cari printer'}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {printers.map((p) => {
              const isConnected = connectedPrinterId === p.id;
              return (
                <div
                  key={p.id}
                  className={`p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                    isConnected
                      ? 'bg-[#ECFDF5] border-[#059669]'
                      : 'bg-white border-[#E0E9F6] hover:border-[#C7DDFC]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                        isConnected
                          ? 'bg-[#A7F3D0] border-[#059669] text-[#047857]'
                          : 'bg-[#F4F8FD] border-[#DCE7F5] text-[#344B73]'
                      }`}
                    >
                      <Zap className="w-4 h-4" strokeWidth={1.8} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0B1F4B] truncate">
                        {p.name}
                      </div>
                      <div className="text-[11px] text-[#647DA6] mt-0.5 truncate">
                        {p.location} · <span className="font-mono-tabular">{p.connectionType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        isConnected
                          ? 'bg-[#059669] text-white'
                          : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                      }`}
                    >
                      {isConnected ? 'Terkoneksi' : p.status}
                    </span>

                    {isConnected ? (
                      <button
                        type="button"
                        onClick={onDisconnect}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2]"
                      >
                        Putuskan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectPrinter(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                        <span>Koneksikan</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#EEF4FC] bg-[#F4F8FD] flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] text-[#647DA6]">
            Pastikan perangkat USB atau WiFi LAN aktif.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
