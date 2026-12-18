import React from 'react';
import { Bell, Check, Menu, Printer, QrCode } from 'lucide-react';
import { OUTLET_INFO } from '../data/reservations';
import {
  AdminScreen,
  AppNotification,
  NavigationLabelsSettings,
} from '../types/reservation';

interface TopHeaderProps {
  activeScreen: AdminScreen;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onSelectNotification: (n: AppNotification) => void;
  onNavigateScreen: (screen: AdminScreen) => void;
  onOpenMobileMenu: () => void;
  navLabels?: NavigationLabelsSettings;
  printerConnected: boolean;
  onTogglePrinterConnection: () => void;
}

const SCREEN_META: Record<AdminScreen, { group: string; title: string }> = {
  dashboard: { group: 'Operasional', title: 'Dashboard' },
  reservasi: { group: 'Operasional', title: 'Reservasi' },
  scan_qr: { group: 'Operasional', title: 'Scan QR & Check-in' },
  kasir: { group: 'Operasional', title: 'Kasir POS' },
  stok: { group: 'Operasional', title: 'Stok & Gudang' },
  lahan: { group: 'Master Camp', title: 'Lahan' },
  spot: { group: 'Master Camp', title: 'Spot' },
  kavling: { group: 'Master Camp', title: 'Kavling' },
  paket: { group: 'Master Camp', title: 'Paket' },
  fasilitas: { group: 'Master Camp', title: 'Fasilitas' },
  voucher: { group: 'Master Camp', title: 'Voucher' },
  refund: { group: 'Keuangan', title: 'Antrean Refund' },
  verifikasi: { group: 'Keuangan', title: 'Verifikasi Pembayaran' },
  laporan: { group: 'Keuangan', title: 'Laporan' },
  pelanggan: { group: 'Lainnya', title: 'Pelanggan' },
  audit_log: { group: 'Lainnya', title: 'Audit Log' },
  alur_booking: { group: 'Lainnya', title: 'Alur Booking' },
  pengaturan_reservasi: { group: 'Pengaturan', title: 'Pengaturan Reservasi' },
  pengaturan_tampilan: { group: 'Pengaturan', title: 'Pengaturan Tampilan' },
  pengaturan_label: { group: 'Pengaturan', title: 'Label & Judul Menu' },
  pengaturan_toko: { group: 'Pengaturan', title: 'Pengaturan Toko' },
  pengguna: { group: 'Pengaturan', title: 'Pengguna' },
  peran_izin: { group: 'Pengaturan', title: 'Peran & Izin' },
  template_pesan: { group: 'Pengaturan', title: 'Template Pesan Toko' },
  pengaturan_laporan: { group: 'Pengaturan', title: 'Pengaturan Laporan' },
  pengaturan_pembayaran: { group: 'Pengaturan', title: 'Pengaturan Pembayaran' },
  pengaturan_notifikasi: { group: 'Pengaturan', title: 'Pengaturan Notifikasi' },
};

function resolveMeta(
  screen: AdminScreen,
  navLabels?: NavigationLabelsSettings
): { group: string; title: string } {
  const base = SCREEN_META[screen];
  if (!navLabels) return base;

  const groupMap: Record<string, string> = {
    Operasional: navLabels.groups.operasional,
    'Master Camp': navLabels.groups.masterCamp,
    Keuangan: navLabels.groups.keuangan,
    Lainnya: navLabels.groups.lainnya,
    Pengaturan: navLabels.groups.pengaturan,
  };
  const customTitle =
    (navLabels.titles as Record<string, string>)[screen] || base.title;
  return {
    group: groupMap[base.group] || base.group,
    title: customTitle,
  };
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeScreen,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onNavigateScreen,
  onOpenMobileMenu,
  navLabels,
  printerConnected,
  onTogglePrinterConnection,
}) => {
  const [notifOpen, setNotifOpen] = React.useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;
  const meta = resolveMeta(activeScreen, navLabels);

  return (
    <header className="sticky top-0 z-30 h-[64px] bg-white border-b border-[#DCE7F5] px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Kiri: Tombol mobile + Breadcrumb + Judul 18px */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8]"
        >
          <Menu className="w-4 h-4" strokeWidth={1.8} />
        </button>

        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[#647DA6] truncate">
            {OUTLET_INFO.name} / {meta.group}
          </div>
          <h2 className="text-[18px] font-bold text-[#0B1F4B] leading-tight truncate">
            {meta.title}
          </h2>
        </div>
      </div>

      {/* Kanan: Tombol Koneksi Printer + Scan QR + Notifikasi + Avatar AP */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Tombol Koneksi Printer Termal */}
        <button
          type="button"
          onClick={onTogglePrinterConnection}
          title={
            printerConnected
              ? 'Printer termal terhubung'
              : 'Printer termal tidak terhubung'
          }
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            printerConnected
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857] hover:bg-[#D1FAE5]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2]'
          }`}
        >
          <Printer className="w-4 h-4 shrink-0" strokeWidth={1.8} />
          <span className="hidden sm:inline">
            {printerConnected ? 'Printer Terkoneksi' : 'Tidak Terkoneksi'}
          </span>
          <span
            className={`w-2 h-2 rounded-full ${
              printerConnected ? 'bg-[#059669]' : 'bg-[#DC2626]'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => onNavigateScreen('scan_qr')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors whitespace-nowrap shrink-0"
        >
          <QrCode className="w-4 h-4" strokeWidth={1.8} />
          <span>Scan QR</span>
        </button>

        {/* Notifikasi */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifikasi"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DCE7F5] bg-white text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] transition-colors"
          >
            <Bell className="w-4 h-4" strokeWidth={1.8} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1D4ED8] text-white text-[10px] font-mono-tabular font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_6px_18px_rgba(12,34,88,0.1)] z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#EEF4FC] flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B1F4B]">
                  Notifikasi ({unreadCount})
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Tandai dibaca</span>
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#EEF4FC] max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      onSelectNotification(n);
                      setNotifOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#F8FBFF] transition-colors ${
                      n.unread ? 'bg-[#F4F8FD]' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0B1F4B]">
                        {n.title}
                      </span>
                      <span className="text-[11px] text-[#647DA6] whitespace-nowrap">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-xs text-[#344B73] mt-1">{n.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profil Admin Adi Pratama */}
        <div className="pl-2.5 border-l border-[#DCE7F5] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
            AP
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-xs font-bold text-[#0B1F4B]">Adi Pratama</div>
            <div className="text-[11px] text-[#647DA6]">Admin outlet</div>
          </div>
        </div>
      </div>
    </header>
  );
};
