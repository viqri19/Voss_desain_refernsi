import React from 'react';
import {
  BarChart3,
  BedDouble,
  BellRing,
  CalendarCog,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileBarChart,
  Globe,
  History,
  LayoutDashboard,
  Map,
  MapPin,
  MessageSquareText,
  Package,
  Palette,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Store,
  Tags,
  TicketPercent,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { OUTLET_INFO } from '../data/reservations';
import { AdminScreen, NavigationLabelsSettings } from '../types/reservation';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeScreen: AdminScreen;
  onSelectScreen: (screen: AdminScreen) => void;
  onOpenPublicMode: () => void;
  verifyBadgeCount: number;
  refundBadgeCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  navLabels?: NavigationLabelsSettings;
}

interface MenuItem {
  id: AdminScreen | 'public_mode';
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: number;
  comingSoon?: boolean;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  activeScreen,
  onSelectScreen,
  onOpenPublicMode,
  verifyBadgeCount,
  refundBadgeCount,
  mobileOpen,
  onCloseMobile,
  navLabels,
}) => {
  const [outletOpen, setOutletOpen] = React.useState(false);

  const groups: MenuGroup[] = [
    {
      label: navLabels?.groups.operasional || 'Operasional',
      items: [
        {
          id: 'dashboard',
          label: navLabels?.titles.dashboard || 'Dashboard',
          icon: LayoutDashboard,
        },
        {
          id: 'reservasi',
          label: navLabels?.titles.reservasi || 'Reservasi',
          icon: CalendarDays,
          badge: verifyBadgeCount > 0 ? verifyBadgeCount : undefined,
        },
        {
          id: 'scan_qr',
          label: navLabels?.titles.scan_qr || 'Scan QR & Check-in',
          icon: QrCode,
        },
        { id: 'kasir', label: 'Kasir POS', icon: CreditCard, comingSoon: true },
        {
          id: 'stok',
          label: 'Stok & Gudang',
          icon: Package,
          comingSoon: true,
        },
      ],
    },
    {
      label: navLabels?.groups.masterCamp || 'Master Camp',
      items: [
        { id: 'lahan', label: navLabels?.titles.lahan || 'Lahan', icon: Map },
        { id: 'spot', label: navLabels?.titles.spot || 'Spot', icon: MapPin },
        {
          id: 'kavling',
          label: navLabels?.titles.kavling || 'Kavling',
          icon: BedDouble,
        },
        { id: 'paket', label: navLabels?.titles.paket || 'Paket', icon: Package },
        {
          id: 'fasilitas',
          label: navLabels?.titles.fasilitas || 'Fasilitas',
          icon: Sparkles,
        },
        {
          id: 'voucher',
          label: navLabels?.titles.voucher || 'Voucher',
          icon: TicketPercent,
        },
      ],
    },
    {
      label: navLabels?.groups.keuangan || 'Keuangan',
      items: [
        {
          id: 'refund',
          label: 'Antrean Refund',
          icon: ReceiptText,
          badge: refundBadgeCount > 0 ? refundBadgeCount : undefined,
        },
        {
          id: 'verifikasi',
          label: 'Verifikasi Pembayaran',
          icon: ShieldCheck,
        },
        { id: 'laporan', label: 'Laporan', icon: BarChart3 },
      ],
    },
    {
      label: navLabels?.groups.lainnya || 'Lainnya',
      items: [
        {
          id: 'public_mode',
          label: 'Halaman booking publik',
          icon: Globe,
        },
        {
          id: 'pelanggan',
          label: navLabels?.titles.pelanggan || 'Pelanggan',
          icon: Users,
        },
        { id: 'audit_log', label: 'Audit Log', icon: History },
        { id: 'alur_booking', label: 'Alur Booking', icon: Workflow },
      ],
    },
    {
      label: navLabels?.groups.pengaturan || 'Pengaturan',
      items: [
        {
          id: 'pengaturan_reservasi',
          label: 'Pengaturan Reservasi',
          icon: CalendarCog,
        },
        {
          id: 'pengaturan_tampilan',
          label: 'Pengaturan Tampilan',
          icon: Palette,
        },
        {
          id: 'pengaturan_label',
          label: navLabels?.titles.pengaturan_label || 'Label & Judul Menu',
          icon: Tags,
        },
        { id: 'pengaturan_toko', label: 'Pengaturan Toko', icon: Store },
        { id: 'pengguna', label: 'Pengguna', icon: Users },
        { id: 'peran_izin', label: 'Peran & Izin', icon: ShieldCheck },
        {
          id: 'template_pesan',
          label: 'Template Pesan Toko',
          icon: MessageSquareText,
        },
        {
          id: 'pengaturan_laporan',
          label: 'Pengaturan Laporan',
          icon: FileBarChart,
        },
        {
          id: 'pengaturan_pembayaran',
          label: 'Pengaturan Pembayaran',
          icon: CreditCard,
        },
        {
          id: 'pengaturan_notifikasi',
          label: 'Pengaturan Notifikasi',
          icon: BellRing,
        },
      ],
    },
  ];

  const handleClick = (item: MenuItem) => {
    if (item.id === 'public_mode') {
      onOpenPublicMode();
    } else {
      onSelectScreen(item.id);
    }
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#091D4A]/45 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-[#091D4A] via-[#0D2A6B] to-[#123788] text-white transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 shrink-0 ${
          collapsed ? 'w-[72px]' : 'w-[236px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Logo VOSS putih di atas + tombol collapse */}
        <div className="flex items-center justify-between px-4 h-[64px] border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => onSelectScreen('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-lg"
            title="VOSS — Virtual One-Stop System"
          >
            <img
              src="/assets/aistudio/logo-voss_042fd097.png"
              alt="VOSS Virtual One-Stop System"
              referrerPolicy="no-referrer"
              className={`object-contain shrink-0 ${
                collapsed ? 'h-8 w-8' : 'h-10 w-auto max-w-[146px]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/10 text-blue-100 hover:bg-white/20 hover:text-white transition-colors shrink-0"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
            ) : (
              <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu"
            className="lg:hidden inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/10 text-white"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Selector Outlet */}
        {!collapsed ? (
          <div className="px-3.5 pt-3.5 pb-3 border-b border-white/10 relative shrink-0">
            <button
              type="button"
              onClick={() => setOutletOpen((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 text-left transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-white truncate">
                  {OUTLET_INFO.name}
                </div>
                <div className="text-[11px] text-blue-100/80 truncate">
                  {OUTLET_INFO.subtitle}
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-blue-100 shrink-0 transition-transform ${
                  outletOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={1.8}
              />
            </button>

            {outletOpen && (
              <div className="absolute left-3.5 right-3.5 top-full mt-1 z-30 bg-white border border-[#E0E9F6] rounded-xl shadow-[0_6px_18px_rgba(12,34,88,0.12)] py-1.5 text-[#0F1E3D]">
                <button
                  type="button"
                  onClick={() => setOutletOpen(false)}
                  className="w-full px-3 py-2 text-left flex items-start gap-2 bg-[#EFF6FF] text-[#1D4ED8] text-xs font-semibold"
                >
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" strokeWidth={1.8} />
                  <div>
                    <div>{OUTLET_INFO.name}</div>
                    <div className="text-[11px] font-normal text-[#647DA6]">
                      {OUTLET_INFO.subtitle}
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-3 flex justify-center border-b border-white/10 shrink-0">
            <button
              type="button"
              onClick={onToggleCollapse}
              title={OUTLET_INFO.name}
              className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white"
            >
              <MapPin className="w-4 h-4" strokeWidth={1.8} />
            </button>
          </div>
        )}

        {/* Grup Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {groups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-200/70">
                  {group.label}
                </div>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id !== 'public_mode' && activeScreen === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleClick(item)}
                        title={collapsed ? item.label : undefined}
                        className={`w-full flex items-center ${
                          collapsed ? 'justify-center px-2' : 'justify-between px-3'
                        } py-2 rounded-xl text-[13px] transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-white text-[#0B235A] font-bold'
                            : 'text-blue-100/85 font-medium hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#1D4ED8]' : 'text-blue-100/85'
                            }`}
                            strokeWidth={1.8}
                          />
                          {!collapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>

                        {!collapsed && item.badge !== undefined && (
                          <span
                            className={`font-mono-tabular text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                              isActive
                                ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                : 'bg-white/15 text-white'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}

                        {!collapsed && item.comingSoon && (
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                              isActive
                                ? 'bg-[#F4F8FE] text-[#647DA6]'
                                : 'bg-white/10 text-blue-100/80'
                            }`}
                          >
                            Segera
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer Sidebar */}
        {!collapsed && (
          <div className="px-3.5 py-3 border-t border-white/10 space-y-2 shrink-0">
            <div className="text-[11px] text-blue-100/80 font-medium">
              VOSS Hospitality · 2026
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/10 text-[11px] text-blue-100/85">
              Mode prototipe · data dummy
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
