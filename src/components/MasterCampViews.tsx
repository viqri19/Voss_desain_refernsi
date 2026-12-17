import React from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Eye,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Tags,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { formatRupiahNoSpace } from '../data/reservations';
import {
  EquipmentItem,
  FacilityItem,
  JuneCalendarDayInfo,
  KavlingDateStatusEntry,
  KavlingDayStatus,
  KavlingOption,
  LahanItem,
  NavigationLabelsSettings,
  PackageOption,
  PricingTaxSettings,
  SpotItem,
  TaxMode,
  VoucherItem,
  VoucherStatus,
} from '../types/reservation';
import { buildSvgPhotoDataUrl, formatTaxBadge } from '../utils/photoPresets';

const JUNE_HARI_NAMES = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const WeekdayWeekendTaxFields: React.FC<{
  title?: string;
  wdMode: TaxMode;
  wdVal: number;
  weMode: TaxMode;
  weVal: number;
  included: boolean;
  onChange: (next: {
    wdMode: TaxMode;
    wdVal: number;
    weMode: TaxMode;
    weVal: number;
    included: boolean;
  }) => void;
}> = ({ title = 'Pajak Weekday & Weekend', wdMode, wdVal, weMode, weVal, included, onChange }) => (
  <div className="rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] p-3 space-y-2.5">
    <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0B1F4B]">
      {title}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <div className="bg-white rounded-lg border border-[#DCE7F5] p-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#647DA6]">Pajak Weekday</span>
          <div className="inline-flex rounded-md border border-[#DCE7F5] bg-[#F4F8FD] p-0.5 text-[10px] font-semibold">
            {(['Persen', 'Nominal'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ wdMode: m, wdVal, weMode, weVal, included })}
                className={`px-1.5 py-0.5 rounded ${
                  wdMode === m ? 'bg-[#1D4ED8] text-white' : 'text-[#344B73]'
                }`}
              >
                {m === 'Persen' ? '%' : 'Rp'}
              </button>
            ))}
          </div>
        </div>
        <input
          type="number"
          min={0}
          step={wdMode === 'Persen' ? 1 : 1000}
          value={wdVal}
          onChange={(e) =>
            onChange({
              wdMode,
              wdVal: Math.max(0, Number(e.target.value) || 0),
              weMode,
              weVal,
              included,
            })
          }
          className="h-9 w-full rounded-lg border border-[#DCE7F5] px-2.5 text-xs font-mono-tabular text-[#0F1E3D]"
        />
      </div>

      <div className="bg-white rounded-lg border border-[#C7DDFC] p-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#1D4ED8]">Pajak Weekend</span>
          <div className="inline-flex rounded-md border border-[#C7DDFC] bg-[#EFF6FF] p-0.5 text-[10px] font-semibold">
            {(['Persen', 'Nominal'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ wdMode, wdVal, weMode: m, weVal, included })}
                className={`px-1.5 py-0.5 rounded ${
                  weMode === m ? 'bg-[#1D4ED8] text-white' : 'text-[#344B73]'
                }`}
              >
                {m === 'Persen' ? '%' : 'Rp'}
              </button>
            ))}
          </div>
        </div>
        <input
          type="number"
          min={0}
          step={weMode === 'Persen' ? 1 : 1000}
          value={weVal}
          onChange={(e) =>
            onChange({
              wdMode,
              wdVal,
              weMode,
              weVal: Math.max(0, Number(e.target.value) || 0),
              included,
            })
          }
          className="h-9 w-full rounded-lg border border-[#C7DDFC] bg-[#F8FBFF] px-2.5 text-xs font-mono-tabular text-[#0F1E3D]"
        />
      </div>
    </div>

    <label className="flex items-center gap-2 text-xs font-medium text-[#344B73] cursor-pointer">
      <input
        type="checkbox"
        checked={included}
        onChange={(e) =>
          onChange({ wdMode, wdVal, weMode, weVal, included: e.target.checked })
        }
      />
      <span>Harga sudah termasuk pajak (tidak ditambahkan di rincian)</span>
    </label>
  </div>
);

const TaxPanelCard: React.FC<{
  title: string;
  subtitle: string;
  taxSettings: PricingTaxSettings;
  onSaveTax: (next: PricingTaxSettings) => void;
  onApplyAllLabel?: string;
  onApplyAll?: (next: PricingTaxSettings) => void;
}> = ({
  title,
  subtitle,
  taxSettings,
  onSaveTax,
  onApplyAllLabel,
  onApplyAll,
}) => {
  const [wdMode, setWdMode] = React.useState<TaxMode>(
    taxSettings.weekdayTaxMode || 'Persen'
  );
  const [wdVal, setWdVal] = React.useState(
    taxSettings.weekdayTaxValue ?? taxSettings.taxPct ?? 0
  );
  const [weMode, setWeMode] = React.useState<TaxMode>(
    taxSettings.weekendTaxMode || 'Persen'
  );
  const [weVal, setWeVal] = React.useState(
    taxSettings.weekendTaxValue ?? taxSettings.taxPct ?? 0
  );
  const [servicePct, setServicePct] = React.useState(taxSettings.servicePct);
  const [taxIncluded, setTaxIncluded] = React.useState(taxSettings.taxIncluded);

  React.useEffect(() => {
    setWdMode(taxSettings.weekdayTaxMode || 'Persen');
    setWdVal(taxSettings.weekdayTaxValue ?? taxSettings.taxPct ?? 0);
    setWeMode(taxSettings.weekendTaxMode || 'Persen');
    setWeVal(taxSettings.weekendTaxValue ?? taxSettings.taxPct ?? 0);
    setServicePct(taxSettings.servicePct);
    setTaxIncluded(taxSettings.taxIncluded);
  }, [taxSettings]);

  const current: PricingTaxSettings = {
    taxPct: wdMode === 'Persen' ? wdVal : 0,
    weekdayTaxMode: wdMode,
    weekdayTaxValue: wdVal,
    weekendTaxMode: weMode,
    weekendTaxValue: weVal,
    servicePct,
    taxIncluded,
  };

  return (
    <section className="max-w-2xl bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#0B1F4B]">{title}</h2>
        <p className="text-xs text-[#647DA6] mt-0.5">{subtitle}</p>
      </div>

      <WeekdayWeekendTaxFields
        wdMode={wdMode}
        wdVal={wdVal}
        weMode={weMode}
        weVal={weVal}
        included={taxIncluded}
        onChange={(next) => {
          setWdMode(next.wdMode);
          setWdVal(next.wdVal);
          setWeMode(next.weMode);
          setWeVal(next.weVal);
          setTaxIncluded(next.included);
        }}
      />

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
          Service charge (%)
        </label>
        <input
          type="number"
          min={0}
          max={30}
          value={servicePct}
          onChange={(e) =>
            setServicePct(Math.max(0, Number(e.target.value) || 0))
          }
          className="h-10 w-full sm:w-48 rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D]"
        />
      </div>

      <p className="text-xs text-[#647DA6]">
        Pajak weekday &amp; weekend mendukung persentase (%) maupun nominal (Rp) dan dapat disesuaikan di tiap item. Default 0% sampai diatur.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSaveTax(current)}
          className="inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
        >
          Simpan aturan pajak
        </button>
        {onApplyAll && onApplyAllLabel && (
          <button
            type="button"
            onClick={() => onApplyAll(current)}
            className="inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
          >
            {onApplyAllLabel}
          </button>
        )}
      </div>
    </section>
  );
};

const PhotoUploaderField: React.FC<{
  photoUrl?: string;
  title: string;
  subtitle: string;
  variant: 'lahan' | 'spot' | 'kavling';
  onChange: (url: string) => void;
}> = ({ photoUrl, title, subtitle, variant, onChange }) => {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const previewSrc =
    photoUrl ||
    buildSvgPhotoDataUrl(
      variant,
      title || 'Preview Foto',
      subtitle || 'Ditampilkan di halaman reservasi online',
      'pine'
    );

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
        Foto Area (Tampil di Reservasi Online)
      </label>
      <div className="rounded-xl border border-[#DCE7F5] bg-[#F4F8FD] p-2.5 space-y-2.5">
        <img
          src={previewSrc}
          alt={title || 'Foto area'}
          className="w-full h-32 object-cover rounded-lg border border-[#DCE7F5] bg-white"
        />
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
          >
            <ImagePlus className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Unggah foto</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onChange(
                buildSvgPhotoDataUrl(
                  variant,
                  title || 'Area Wisata',
                  subtitle || 'Tampil di reservasi online',
                  'emerald'
                )
              )
            }
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
          >
            Ilustrasi Hijau
          </button>
          <button
            type="button"
            onClick={() =>
              onChange(
                buildSvgPhotoDataUrl(
                  variant,
                  title || 'Area Wisata',
                  subtitle || 'Tampil di reservasi online',
                  'pine'
                )
              )
            }
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
          >
            Ilustrasi Biru
          </button>
        </div>
      </div>
    </div>
  );
};

const AreaPhotoPreview: React.FC<{
  photoUrl?: string;
  title: string;
  className?: string;
}> = ({ photoUrl, title, className = 'w-full h-[148px] rounded-xl border border-[#DCE7F5]' }) => {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={title}
        className={`${className} object-cover bg-[#F4F8FD]`}
      />
    );
  }
  return (
    <img
      src={buildSvgPhotoDataUrl('lahan', title, 'Pratinjau area', 'pine')}
      alt={title}
      className={`${className} object-cover bg-[#F4F8FD]`}
    />
  );
};


/* =========================================================
   PROMPT 1 — LAHAN
========================================================= */
interface LahanViewProps {
  lahans: LahanItem[];
  spots: SpotItem[];
  kavlings: KavlingOption[];
  navLabels?: NavigationLabelsSettings;
  onSaveLahan: (item: LahanItem, isNew: boolean) => void;
  onToggleLahanStatus: (id: string) => void;
  onOpenKavling: () => void;
}

export const LahanView: React.FC<LahanViewProps> = ({
  lahans,
  spots,
  kavlings,
  navLabels,
  onSaveLahan,
  onToggleLahanStatus,
  onOpenKavling,
}) => {
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'Semua' | 'Aktif' | 'Nonaktif'>('Semua');
  const [drawerId, setDrawerId] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  const [editId, setEditId] = React.useState<string | null>(null);
  const [formName, setFormName] = React.useState('');
  const [formArea, setFormArea] = React.useState('1,0 ha');
  const [formDesc, setFormDesc] = React.useState('');
  const [formStatus, setFormStatus] = React.useState<'Aktif' | 'Nonaktif'>('Aktif');
  const [formPhotoUrl, setFormPhotoUrl] = React.useState('');

  const groupTitle = navLabels?.groups.masterCamp || 'Master Camp';
  const pageTitle = navLabels?.titles.lahan || 'Lahan';
  const spotLabel = navLabels?.titles.spot || 'Spot';
  const kavLabel = navLabels?.titles.kavling || 'Kavling';

  const selected = drawerId ? lahans.find((l) => l.id === drawerId) || null : null;

  const filtered = lahans.filter((l) => {
    if (statusFilter !== 'Semua' && l.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (q && !l.name.toLowerCase().includes(q)) return false;
    return true;
  });

  const activeLahanCount = lahans.filter((l) => l.status === 'Aktif').length;
  const totalCap = kavlings.reduce((s, k) => s + k.capacity, 0);

  const openAdd = () => {
    setEditId(null);
    setFormName('');
    setFormArea('1,0 ha');
    setFormDesc('');
    setFormStatus('Aktif');
    setFormPhotoUrl(
      buildSvgPhotoDataUrl('lahan', 'Area Baru', 'Ditampilkan di reservasi online', 'pine')
    );
    setModalOpen(true);
  };

  const openEdit = (item: LahanItem) => {
    setEditId(item.id);
    setFormName(item.name);
    setFormArea(item.areaHa);
    setFormDesc(item.description);
    setFormStatus(item.status);
    setFormPhotoUrl(
      item.photoUrl ||
        buildSvgPhotoDataUrl('lahan', item.name, item.areaHa, 'pine')
    );
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const existing = editId ? lahans.find((l) => l.id === editId) : null;
    onSaveLahan(
      {
        id: editId || `lahan-${Date.now()}`,
        name: formName.trim(),
        areaHa: formArea.trim() || '1,0 ha',
        spotCount: existing ? existing.spotCount : 1,
        kavlingCount: existing ? existing.kavlingCount : 0,
        capacity: existing ? existing.capacity : 4,
        status: formStatus,
        description: formDesc.trim() || 'Area baru di Lembayung Pinus.',
        photoUrl:
          formPhotoUrl ||
          buildSvgPhotoDataUrl('lahan', formName.trim(), formArea.trim() || '1,0 ha', 'pine'),
      },
      !editId
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / {groupTitle} / {pageTitle}
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            {pageTitle}
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Kelola {pageTitle.toLowerCase()}, foto area untuk reservasi online, dan {spotLabel.toLowerCase()} di dalamnya.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          <span>Tambah {pageTitle.toLowerCase()}</span>
        </button>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: pageTitle, val: `${activeLahanCount} aktif` },
          { label: spotLabel, val: `${spots.length}` },
          { label: kavLabel, val: `${kavlings.length}` },
          { label: 'Kapasitas', val: `${totalCap}` },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
              {card.label}
            </div>
            <div className="text-xl font-bold text-[#0B1F4B] font-mono-tabular mt-1.5">
              {card.val}
            </div>
          </div>
        ))}
      </section>

      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.8} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Cari nama ${pageTitle.toLowerCase()}...`}
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white pl-9 pr-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'Semua' | 'Aktif' | 'Nonaktif')}
          className="h-10 rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none sm:w-44"
        >
          <option value="Semua">Semua status</option>
          <option value="Aktif">Aktif</option>
          <option value="Nonaktif">Nonaktif</option>
        </select>
      </section>

      <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#EEF4FC]">
          <h2 className="text-sm font-bold text-[#0B1F4B]">Daftar {pageTitle.toLowerCase()}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EEF4FC] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                <th className="py-3 px-5">{pageTitle}</th>
                <th className="py-3 px-4 text-right">Luas</th>
                <th className="py-3 px-4 text-right">{spotLabel}</th>
                <th className="py-3 px-4 text-right">{kavLabel}</th>
                <th className="py-3 px-4 text-right">Kapasitas</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setDrawerId(item.id)}
                  className="hover:bg-[#F8FBFF] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-3">
                      <AreaPhotoPreview
                        photoUrl={item.photoUrl}
                        title={item.name}
                        className="w-14 h-9 rounded-lg border border-[#DCE7F5] shrink-0"
                      />
                      <span className="font-semibold text-[#0B1F4B]">{item.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular text-[#344B73]">
                    {item.areaHa}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular text-[#344B73]">
                    {item.spotCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular text-[#344B73]">
                    {item.kavlingCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular text-[#0B1F4B] font-semibold">
                    {item.capacity}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        item.status === 'Aktif'
                          ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                          : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td
                    className="py-3 px-5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        title={`Ubah ${pageTitle.toLowerCase()}`}
                        className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] inline-flex items-center justify-center"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={onOpenKavling}
                        title={`Lihat ${kavLabel.toLowerCase()}`}
                        className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] inline-flex items-center justify-center"
                      >
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </button>
                    </div>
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
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#0B1F4B]">{selected.name}</h2>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    selected.status === 'Aktif'
                      ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                      : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                  }`}
                >
                  {selected.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerId(null)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <AreaPhotoPreview photoUrl={selected.photoUrl} title={selected.name} />

              <div className="bg-[#F4F8FD] border border-[#E0E9F6] rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Luas area</span>
                  <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                    {selected.areaHa}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#DCE7F5] text-[#344B73]">
                  {selected.description}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                  Daftar {spotLabel.toLowerCase()}
                </div>
                <div className="space-y-2">
                  {spots
                    .filter((s) => s.lahanName === selected.name)
                    .map((s) => (
                      <div
                        key={s.id}
                        className="p-3 rounded-xl border border-[#E0E9F6] flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-[#0B1F4B]">{s.name}</span>
                        <span className="font-mono-tabular text-[#647DA6]">
                          {s.kavlingCount} {kavLabel.toLowerCase()}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                  {kavLabel} di area ini
                </div>
                <div className="space-y-2">
                  {kavlings
                    .filter((k) => k.lahan === selected.name)
                    .map((k) => (
                      <div
                        key={k.id}
                        className="p-3 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#0B1F4B]">{k.name}</div>
                          <div className="text-[#647DA6]">
                            {k.spot} · kapasitas {k.capacity}
                          </div>
                        </div>
                        <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                          {formatRupiahNoSpace(k.pricePerNight)}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#EEF4FC] bg-[#F4F8FD] flex gap-2">
              <button
                type="button"
                onClick={() => {
                  openEdit(selected);
                  setDrawerId(null);
                }}
                className="flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                Ubah {pageTitle.toLowerCase()} &amp; foto
              </button>
              <button
                type="button"
                onClick={() => onToggleLahanStatus(selected.id)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3]"
              >
                {selected.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                {editId ? `Ubah ${pageTitle.toLowerCase()}` : `Tambah ${pageTitle.toLowerCase()}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              <PhotoUploaderField
                photoUrl={formPhotoUrl}
                title={formName || pageTitle}
                subtitle={formArea || 'Area wisata'}
                variant="lahan"
                onChange={setFormPhotoUrl}
              />
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  Nama {pageTitle.toLowerCase()}
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Lahan Mahoni"
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                    Luas (ha)
                  </label>
                  <input
                    type="text"
                    value={formArea}
                    onChange={(e) => setFormArea(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'Aktif' | 'Nonaktif')}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  Deskripsi
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE7F5] p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 2 — SPOT
========================================================= */
interface SpotViewProps {
  spots: SpotItem[];
  lahans: LahanItem[];
  kavlings: KavlingOption[];
  navLabels?: NavigationLabelsSettings;
  onSaveSpot: (item: SpotItem, isNew: boolean) => void;
  onToggleSpotStatus: (id: string) => void;
}

export const SpotView: React.FC<SpotViewProps> = ({
  spots,
  lahans,
  kavlings,
  navLabels,
  onSaveSpot,
  onToggleSpotStatus,
}) => {
  const [search, setSearch] = React.useState('');
  const [lahanFilter, setLahanFilter] = React.useState('Semua');
  const [drawerId, setDrawerId] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  const [editId, setEditId] = React.useState<string | null>(null);
  const [formName, setFormName] = React.useState('');
  const [formLahan, setFormLahan] = React.useState(lahans[0]?.name || 'Lahan Pinus');
  const [formNotes, setFormNotes] = React.useState('');
  const [formPhotoUrl, setFormPhotoUrl] = React.useState('');

  const groupTitle = navLabels?.groups.masterCamp || 'Master Camp';
  const pageTitle = navLabels?.titles.spot || 'Spot';
  const lahanLabel = navLabels?.titles.lahan || 'Lahan';
  const kavLabel = navLabels?.titles.kavling || 'Kavling';

  const selected = drawerId ? spots.find((s) => s.id === drawerId) || null : null;

  const filtered = spots.filter((s) => {
    if (lahanFilter !== 'Semua' && s.lahanName !== lahanFilter) return false;
    const q = search.trim().toLowerCase();
    if (q && !s.name.toLowerCase().includes(q)) return false;
    return true;
  });

  const openAdd = () => {
    setEditId(null);
    setFormName('');
    setFormLahan(lahans[0]?.name || 'Lahan Pinus');
    setFormNotes('');
    setFormPhotoUrl(
      buildSvgPhotoDataUrl('spot', 'Spot Baru', lahans[0]?.name || 'Area wisata', 'emerald')
    );
    setModalOpen(true);
  };

  const openEdit = (s: SpotItem) => {
    setEditId(s.id);
    setFormName(s.name);
    setFormLahan(s.lahanName);
    setFormNotes(s.notes || '');
    setFormPhotoUrl(
      s.photoUrl || buildSvgPhotoDataUrl('spot', s.name, s.lahanName, 'emerald')
    );
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const prev = editId ? spots.find((s) => s.id === editId) : null;
    onSaveSpot(
      {
        id: editId || `spot-${Date.now()}`,
        name: formName.trim(),
        lahanName: formLahan,
        kavlingCount: prev ? prev.kavlingCount : 0,
        capacity: prev ? prev.capacity : 0,
        status: prev ? prev.status : 'Aktif',
        notes: formNotes.trim(),
        photoUrl:
          formPhotoUrl ||
          buildSvgPhotoDataUrl('spot', formName.trim(), formLahan, 'emerald'),
      },
      !editId
    );
    setModalOpen(false);
    setEditId(null);
    setFormName('');
    setFormNotes('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / {groupTitle} / {pageTitle}
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            {pageTitle}
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Kelompok {kavLabel.toLowerCase()} di dalam satu {lahanLabel.toLowerCase()} lengkap dengan foto untuk tamu online.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          <span>Tambah {pageTitle.toLowerCase()}</span>
        </button>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: pageTitle, val: `${spots.length}` },
          { label: kavLabel, val: `${kavlings.length}` },
          {
            label: 'Kapasitas',
            val: `${kavlings.reduce((s, k) => s + k.capacity, 0)}`,
          },
        ].map((c) => (
          <div
            key={c.label}
            className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
              {c.label}
            </div>
            <div className="text-xl font-bold text-[#0B1F4B] font-mono-tabular mt-1.5">
              {c.val}
            </div>
          </div>
        ))}
      </section>

      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.8} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Cari ${pageTitle.toLowerCase()}...`}
            className="h-10 w-full rounded-lg border border-[#DCE7F5] pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={lahanFilter}
          onChange={(e) => setLahanFilter(e.target.value)}
          className="h-10 rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm sm:w-48"
        >
          <option value="Semua">Semua {lahanLabel.toLowerCase()}</option>
          {lahans.map((l) => (
            <option key={l.id} value={l.name}>
              {l.name}
            </option>
          ))}
        </select>
      </section>

      <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EEF4FC] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                <th className="py-3 px-5">{pageTitle}</th>
                <th className="py-3 px-4">{lahanLabel}</th>
                <th className="py-3 px-4">{kavLabel}</th>
                <th className="py-3 px-4 text-right">Kapasitas</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => setDrawerId(s.id)}
                  className="hover:bg-[#F8FBFF] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-3">
                      <AreaPhotoPreview
                        photoUrl={s.photoUrl}
                        title={s.name}
                        className="w-14 h-9 rounded-lg border border-[#DCE7F5] shrink-0"
                      />
                      <span className="font-semibold text-[#0B1F4B]">{s.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#344B73]">{s.lahanName}</td>
                  <td className="py-3 px-4 font-mono-tabular text-[#344B73]">
                    {s.kavlingCount} {kavLabel.toLowerCase()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#0B1F4B]">
                    {s.capacity}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        s.status === 'Aktif'
                          ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                          : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td
                    className="py-3 px-5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        title={`Ubah ${pageTitle.toLowerCase()}`}
                        className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] inline-flex items-center justify-center"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSpotStatus(s.id)}
                        className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                      >
                        {s.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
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
                <h2 className="text-base font-bold text-[#0B1F4B]">{selected.name}</h2>
                <p className="text-xs text-[#647DA6]">{selected.lahanName}</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerId(null)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <AreaPhotoPreview photoUrl={selected.photoUrl} title={selected.name} />

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                  {kavLabel} di {selected.name}
                </div>
                {kavlings
                  .filter((k) => k.spot === selected.name)
                  .map((k) => (
                    <div
                      key={k.id}
                      className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-[#0B1F4B]">{k.name}</div>
                        <div className="text-[#647DA6]">Kapasitas {k.capacity} orang</div>
                      </div>
                      <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                        {formatRupiahNoSpace(k.pricePerNight)}/malam
                      </span>
                    </div>
                  ))}
              </div>
              {selected.notes && (
                <div className="p-3.5 rounded-xl border border-[#E0E9F6] text-xs text-[#344B73]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] block mb-1">
                    Catatan
                  </span>
                  {selected.notes}
                </div>
              )}
            </div>
            <div className="p-4 border-t border-[#EEF4FC] bg-[#F4F8FD] flex gap-2">
              <button
                type="button"
                onClick={() => {
                  openEdit(selected);
                  setDrawerId(null);
                }}
                className="flex-1 h-10 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                Ubah {pageTitle.toLowerCase()} &amp; foto
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                {editId ? `Ubah ${pageTitle.toLowerCase()}` : `Tambah ${pageTitle.toLowerCase()}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              <PhotoUploaderField
                photoUrl={formPhotoUrl}
                title={formName || pageTitle}
                subtitle={formLahan}
                variant="spot"
                onChange={setFormPhotoUrl}
              />
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  Nama {pageTitle.toLowerCase()}
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Spot D"
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  {lahanLabel}
                </label>
                <select
                  value={formLahan}
                  onChange={(e) => setFormLahan(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm"
                >
                  {lahans.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  Catatan
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE7F5] p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#DCE7F5] text-[#344B73]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 3 — KAVLING
========================================================= */
interface KavlingViewProps {
  kavlings: KavlingOption[];
  spots: SpotItem[];
  facilities: FacilityItem[];
  calendarDays: JuneCalendarDayInfo[];
  taxSettings: PricingTaxSettings;
  kavlingDateStatuses: Record<string, KavlingDateStatusEntry>;
  navLabels?: NavigationLabelsSettings;
  onSaveKavling: (item: KavlingOption, isNew: boolean) => void;
  onToggleKavlingActive: (id: string) => void;
  onSaveCalendarDay: (dayInfo: JuneCalendarDayInfo) => void;
  onSaveKavlingDateStatus: (
    kavlingId: string,
    isoDate: string,
    entry: KavlingDateStatusEntry
  ) => void;
  onSaveTaxSettings: (next: PricingTaxSettings) => void;
  onApplyTaxToAllKavlings: (next: PricingTaxSettings) => void;
}

export const KavlingView: React.FC<KavlingViewProps> = ({
  kavlings,
  spots,
  facilities,
  calendarDays,
  taxSettings,
  kavlingDateStatuses,
  navLabels,
  onSaveKavling,
  onToggleKavlingActive,
  onSaveCalendarDay,
  onSaveKavlingDateStatus,
  onSaveTaxSettings,
  onApplyTaxToAllKavlings,
}) => {
  const [subTab, setSubTab] = React.useState<'list' | 'calendar' | 'tax'>('list');
  const [search, setSearch] = React.useState('');
  const [drawerId, setDrawerId] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  const groupTitle = navLabels?.groups.masterCamp || 'Master Camp';
  const pageTitle = navLabels?.titles.kavling || 'Kavling';
  const lahanLabel = navLabels?.titles.lahan || 'Lahan';
  const spotLabel = navLabels?.titles.spot || 'Spot';
  const fasLabel = navLabels?.titles.fasilitas || 'Fasilitas';

  const [editId, setEditId] = React.useState<string | null>(null);
  const [formName, setFormName] = React.useState('');
  const [formSpotKey, setFormSpotKey] = React.useState('Lahan Pinus · Spot A');
  const [formCap, setFormCap] = React.useState(4);
  const [formPrice, setFormPrice] = React.useState(450000);
  const [formWeekendPrice, setFormWeekendPrice] = React.useState(540000);
  const [formHolidayPrice, setFormHolidayPrice] = React.useState(607500);
  const [formWdTaxMode, setFormWdTaxMode] = React.useState<TaxMode>('Persen');
  const [formWdTaxVal, setFormWdTaxVal] = React.useState(0);
  const [formWeTaxMode, setFormWeTaxMode] = React.useState<TaxMode>('Persen');
  const [formWeTaxVal, setFormWeTaxVal] = React.useState(0);
  const [formTaxIncluded, setFormTaxIncluded] = React.useState(false);
  const [formFeatures, setFormFeatures] = React.useState<string[]>(['Listrik']);
  const [formNotes, setFormNotes] = React.useState('');
  const [formPhotoUrl, setFormPhotoUrl] = React.useState('');

  // Kalender Harga & Status per tanggal state
  const [calKavlingId, setCalKavlingId] = React.useState(
    kavlings[0]?.id || 'pinus-01'
  );
  const [selectedDayNum, setSelectedDayNum] = React.useState(17);
  const calKavling =
    kavlings.find((k) => k.id === calKavlingId) || kavlings[0];
  const selectedDay =
    calendarDays.find((d) => d.day === selectedDayNum) || calendarDays[16];
  const basePinus01Weekday = 450000;
  const calPriceRatio = calKavling
    ? calKavling.pricePerNight / basePinus01Weekday
    : 1;

  const getCalDayDisplayPrice = (d: JuneCalendarDayInfo) => {
    if (!calKavling || calKavling.id === 'pinus-01') return d.pinus01Price;
    if (d.category === 'weekend') {
      return calKavling.weekendPrice ?? Math.round(calKavling.pricePerNight * 1.2);
    }
    if (d.category === 'holiday') {
      return calKavling.holidayPrice ?? Math.round(calKavling.pricePerNight * 1.35);
    }
    if (d.category === 'special') {
      return Math.round((d.pinus01Price * calPriceRatio) / 5000) * 5000;
    }
    return calKavling.pricePerNight;
  };

  const toJuneIso = (day: number) =>
    `2026-06-${String(day).padStart(2, '0')}`;
  const selectedIso = toJuneIso(selectedDay.day);
  const currentDayStatusEntry =
    kavlingDateStatuses[`${calKavlingId}:${selectedIso}`];

  const [dayPrice, setDayPrice] = React.useState(getCalDayDisplayPrice(selectedDay));
  const [dayMinStay, setDayMinStay] = React.useState(selectedDay.minStay);
  const [dayNote, setDayNote] = React.useState(selectedDay.note);
  const [dayKavStatus, setDayKavStatus] = React.useState<KavlingDayStatus>(
    currentDayStatusEntry?.status || 'Tersedia'
  );
  const [dayStatusReason, setDayStatusReason] = React.useState(
    currentDayStatusEntry?.reason || ''
  );

  React.useEffect(() => {
    setDayPrice(getCalDayDisplayPrice(selectedDay));
    setDayMinStay(selectedDay.minStay);
    setDayNote(selectedDay.note);
    const iso = toJuneIso(selectedDay.day);
    const entry = kavlingDateStatuses[`${calKavlingId}:${iso}`];
    setDayKavStatus(entry?.status || 'Tersedia');
    setDayStatusReason(entry?.reason || '');
  }, [selectedDayNum, calKavlingId, calendarDays, kavlingDateStatuses]);

  const selected = drawerId ? kavlings.find((k) => k.id === drawerId) || null : null;

  const filtered = kavlings.filter((k) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${k.name} ${k.lahan} ${k.spot}`.toLowerCase().includes(q);
  });

  const activeCount = kavlings.filter((k) => k.active !== false && k.remainingSlots > 0).length;
  const fullCount = kavlings.filter((k) => k.remainingSlots === 0).length;
  const totalCap = kavlings.reduce((s, k) => s + k.capacity, 0);

  const calMarkedDates = Object.entries(kavlingDateStatuses)
    .filter(
      ([key, val]) =>
        key.startsWith(`${calKavlingId}:`) && val.status !== 'Tersedia'
    )
    .map(([key, val]) => ({
      iso: key.split(':')[1],
      ...val,
    }));

  const openNew = () => {
    setEditId(null);
    setFormName('');
    setFormSpotKey(
      spots[0] ? `${spots[0].lahanName} · ${spots[0].name}` : 'Lahan Pinus · Spot A'
    );
    setFormCap(4);
    setFormPrice(450000);
    setFormWeekendPrice(540000);
    setFormHolidayPrice(607500);
    setFormWdTaxMode(taxSettings.weekdayTaxMode || 'Persen');
    setFormWdTaxVal(taxSettings.weekdayTaxValue ?? taxSettings.taxPct ?? 0);
    setFormWeTaxMode(taxSettings.weekendTaxMode || 'Persen');
    setFormWeTaxVal(taxSettings.weekendTaxValue ?? taxSettings.taxPct ?? 0);
    setFormTaxIncluded(taxSettings.taxIncluded);
    setFormFeatures(['Listrik']);
    setFormNotes('');
    setFormPhotoUrl(
      buildSvgPhotoDataUrl('kavling', `${pageTitle} Baru`, 'Ditampilkan di reservasi online', 'pine')
    );
    setModalOpen(true);
  };

  const openEdit = (k: KavlingOption) => {
    setEditId(k.id);
    setFormName(k.name);
    setFormSpotKey(`${k.lahan} · ${k.spot}`);
    setFormCap(k.capacity);
    setFormPrice(k.pricePerNight);
    setFormWeekendPrice(k.weekendPrice ?? Math.round(k.pricePerNight * 1.2));
    setFormHolidayPrice(k.holidayPrice ?? Math.round(k.pricePerNight * 1.35));
    setFormWdTaxMode(k.weekdayTaxMode || 'Persen');
    setFormWdTaxVal(k.weekdayTaxValue ?? k.taxPct ?? taxSettings.weekdayTaxValue ?? 0);
    setFormWeTaxMode(k.weekendTaxMode || 'Persen');
    setFormWeTaxVal(k.weekendTaxValue ?? k.taxPct ?? taxSettings.weekendTaxValue ?? 0);
    setFormTaxIncluded(k.taxIncluded ?? taxSettings.taxIncluded);
    setFormFeatures(k.features);
    setFormNotes(k.notes || '');
    setFormPhotoUrl(
      k.photoUrl ||
        buildSvgPhotoDataUrl('kavling', k.name, `${k.lahan} · ${k.spot}`, 'pine')
    );
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const [lahan, spot] = formSpotKey.split(' · ');
    const prev = editId ? kavlings.find((k) => k.id === editId) : null;
    onSaveKavling(
      {
        id: editId || `kav-${Date.now()}`,
        name: formName.trim(),
        lahan: lahan || 'Lahan Pinus',
        spot: spot || 'Spot A',
        capacity: formCap,
        pricePerNight: formPrice,
        weekendPrice: formWeekendPrice,
        holidayPrice: formHolidayPrice,
        taxPct: formWdTaxMode === 'Persen' ? formWdTaxVal : 0,
        weekdayTaxMode: formWdTaxMode,
        weekdayTaxValue: formWdTaxVal,
        weekendTaxMode: formWeTaxMode,
        weekendTaxValue: formWeTaxVal,
        taxIncluded: formTaxIncluded,
        remainingSlots: prev ? prev.remainingSlots : 2,
        features: formFeatures,
        notes: formNotes.trim(),
        photoUrl:
          formPhotoUrl ||
          buildSvgPhotoDataUrl(
            'kavling',
            formName.trim(),
            `${lahan || 'Lahan'} · ${spot || 'Spot'}`,
            'pine'
          ),
        active: prev ? prev.active !== false : true,
      },
      !editId
    );
    setModalOpen(false);
  };

  const selectedWeekdayLabel =
    JUNE_HARI_NAMES[new Date(2026, 5, selectedDay.day).getDay()];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / {groupTitle} / {pageTitle}
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            {pageTitle} &amp; Tarif
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Atur unit {pageTitle.toLowerCase()}, foto, tarif weekday/weekend, kalender status &amp; maintenance, serta pajak.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          <span>Tambah {pageTitle.toLowerCase()}</span>
        </button>
      </div>

      {/* Sub-tab: Daftar kavling | Kalender harga & status | Pajak & aturan */}
      <div className="bg-white border border-[#E0E9F6] rounded-2xl p-2 shadow-[0_2px_10px_rgba(12,34,88,0.04)] inline-flex flex-wrap gap-1">
        {(
          [
            { id: 'list', label: `Daftar ${pageTitle.toLowerCase()}` },
            { id: 'calendar', label: 'Kalender harga & status' },
            { id: 'tax', label: 'Pajak & aturan' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === t.id
                ? 'bg-[#1D4ED8] text-white'
                : 'text-[#344B73] hover:text-[#0B1F4B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'list' && (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: pageTitle, val: `${kavlings.length}` },
              { label: 'Kapasitas', val: `${totalCap}` },
              { label: 'Aktif', val: `${activeCount}` },
              { label: 'Penuh', val: `${fullCount}` },
            ].map((c) => (
              <div
                key={c.label}
                className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]"
              >
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                  {c.label}
                </div>
                <div className="text-xl font-bold text-[#0B1F4B] font-mono-tabular mt-1.5">
                  {c.val}
                </div>
              </div>
            ))}
          </section>

          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.8} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Cari ${pageTitle.toLowerCase()}, ${lahanLabel.toLowerCase()}, atau ${spotLabel.toLowerCase()}...`}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] pl-9 pr-3 text-sm"
              />
            </div>
          </section>

          <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EEF4FC] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    <th className="py-3 px-5">{pageTitle}</th>
                    <th className="py-3 px-4">{lahanLabel} · {spotLabel}</th>
                    <th className="py-3 px-4 text-right">Kapasitas</th>
                    <th className="py-3 px-4 text-right">Weekday/malam</th>
                    <th className="py-3 px-4 text-right">Weekend/malam</th>
                    <th className="py-3 px-4 text-right">Pajak</th>
                    <th className="py-3 px-4 text-right">Sisa</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
                  {filtered.map((k) => {
                    const isInactive = k.active === false;
                    const isFull = k.remainingSlots === 0;
                    const badgeLabel = isInactive ? 'Nonaktif' : isFull ? 'Penuh' : 'Aktif';
                    const weekendVal = k.weekendPrice ?? Math.round(k.pricePerNight * 1.2);
                    const wdM = k.weekdayTaxMode || 'Persen';
                    const wdV = k.weekdayTaxValue ?? k.taxPct ?? taxSettings.weekdayTaxValue ?? 0;
                    const weM = k.weekendTaxMode || 'Persen';
                    const weV = k.weekendTaxValue ?? k.taxPct ?? taxSettings.weekendTaxValue ?? 0;
                    const incl = k.taxIncluded ?? taxSettings.taxIncluded;
                    return (
                      <tr
                        key={k.id}
                        onClick={() => setDrawerId(k.id)}
                        className="hover:bg-[#F8FBFF] cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-5">
                          <div className="flex items-center gap-3">
                            <AreaPhotoPreview
                              photoUrl={k.photoUrl}
                              title={k.name}
                              className="w-14 h-9 rounded-lg border border-[#DCE7F5] shrink-0"
                            />
                            <span className="font-semibold text-[#0B1F4B]">{k.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#344B73]">
                          {k.lahan} · {k.spot}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular text-[#0B1F4B]">
                          {k.capacity}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#0B1F4B]">
                          {formatRupiahNoSpace(k.pricePerNight)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#1D4ED8]">
                          {formatRupiahNoSpace(weekendVal)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular text-xs text-[#344B73] whitespace-nowrap">
                          {formatTaxBadge(wdM, wdV, weM, weV, incl)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular text-[#344B73]">
                          {k.remainingSlots}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              badgeLabel === 'Aktif'
                                ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                                : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                            }`}
                          >
                            {badgeLabel}
                          </span>
                        </td>
                        <td
                          className="py-3 px-5 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setCalKavlingId(k.id);
                                setSubTab('calendar');
                              }}
                              title="Atur jadwal / maintenance"
                              className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] inline-flex items-center justify-center"
                            >
                              <CalendarDays className="w-3.5 h-3.5" strokeWidth={1.8} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(k)}
                              title={`Ubah ${pageTitle.toLowerCase()} & tarif`}
                              className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] inline-flex items-center justify-center"
                            >
                              <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleKavlingActive(k.id)}
                              title="Toggle aktif/nonaktif"
                              className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] inline-flex items-center justify-center"
                            >
                              {k.active === false ? (
                                <ToggleLeft className="w-4 h-4 text-[#647DA6]" />
                              ) : (
                                <ToggleRight className="w-4 h-4 text-[#059669]" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {subTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5 items-start">
          <div className="space-y-4">
            <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#0B1F4B]">
                    Kalender Harga &amp; Status · Juni 2026
                  </h2>
                  <p className="text-xs text-[#647DA6]">
                    Klik tanggal untuk menandai tanggal dipilih, ubah harga, atau ubah status maintenance / kejadian tak terduga.
                  </p>
                </div>
                <select
                  value={calKavlingId}
                  onChange={(e) => setCalKavlingId(e.target.value)}
                  className="h-9 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#0B1F4B]"
                >
                  {kavlings.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-[0.1em] text-[#647DA6]">
                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((d) => {
                  const isSelected = d.day === selectedDay.day;
                  const isToday = d.day === 16;
                  const dispPrice = getCalDayDisplayPrice(d);
                  const iso = toJuneIso(d.day);
                  const dayStatus = kavlingDateStatuses[`${calKavlingId}:${iso}`]?.status || 'Tersedia';

                  const bgClass =
                    dayStatus === 'Maintenance'
                      ? 'bg-[#FFFBEB] border-[#F59E0B]'
                      : dayStatus === 'Ditutup'
                      ? 'bg-[#FEF2F2] border-[#FCA5A5]'
                      : dayStatus === 'Penuh Manual'
                      ? 'bg-[#F1F5F9] border-[#CBD5E1]'
                      : d.category === 'weekend'
                      ? 'bg-[#EFF6FF] border-[#C7DDFC]'
                      : d.category === 'holiday'
                      ? 'bg-[#FFFBEB] border-[#FDE68A]'
                      : d.category === 'special'
                      ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                      : 'bg-white border-[#E0E9F6]';

                  return (
                    <button
                      key={d.day}
                      type="button"
                      onClick={() => setSelectedDayNum(d.day)}
                      className={`p-2 rounded-xl border text-left transition-all relative ${bgClass} ${
                        isSelected
                          ? 'ring-2 ring-[#1D4ED8] border-2 border-[#0B235A] shadow-sm'
                          : isToday
                          ? 'border-[#1D4ED8]'
                          : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-tabular text-xs font-bold text-[#0B1F4B]">
                          {d.day}
                        </span>
                        {isSelected ? (
                          <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-[#0B235A] text-white">
                            Dipilih
                          </span>
                        ) : isToday ? (
                          <span className="text-[9px] font-bold text-[#1D4ED8]">
                            Hari ini
                          </span>
                        ) : null}
                      </div>
                      <div className="font-mono-tabular text-[11px] text-[#344B73] mt-1">
                        {Math.round(dispPrice / 1000)}rb
                      </div>
                      {dayStatus !== 'Tersedia' && (
                        <div
                          className={`mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold truncate max-w-full ${
                            dayStatus === 'Maintenance'
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : dayStatus === 'Ditutup'
                              ? 'bg-[#FEE2E2] text-[#B91C1C]'
                              : 'bg-[#E2E8F0] text-[#334155]'
                          }`}
                        >
                          {dayStatus}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-[#EEF4FC] flex flex-wrap items-center gap-3 text-xs text-[#344B73]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded border-2 border-[#0B235A] ring-1 ring-[#1D4ED8] bg-white" />
                  Tanggal dipilih
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded border border-[#C7DDFC] bg-[#EFF6FF]" />
                  Weekend
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded border border-[#F59E0B] bg-[#FFFBEB]" />
                  Maintenance
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded border border-[#FCA5A5] bg-[#FEF2F2]" />
                  Ditutup (Tak terduga)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded border border-[#CBD5E1] bg-[#F1F5F9]" />
                  Penuh Manual
                </span>
              </div>
            </section>

            {/* Daftar tanggal yang ditandai maintenance/ditutup */}
            <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#647DA6]">
                Status Khusus {calKavling?.name} ({calMarkedDates.length})
              </h3>
              {calMarkedDates.length === 0 ? (
                <p className="text-xs text-[#647DA6]">
                  Semua tanggal di bulan ini tersedia normal untuk pemesanan.
                </p>
              ) : (
                <div className="space-y-2">
                  {calMarkedDates.map((m) => (
                    <div
                      key={m.iso}
                      className="p-3 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-mono-tabular font-bold text-[#0B1F4B] mr-2">
                          {m.iso}
                        </span>
                        <span
                          className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            m.status === 'Maintenance'
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : m.status === 'Ditutup'
                              ? 'bg-[#FEE2E2] text-[#B91C1C]'
                              : 'bg-[#E2E8F0] text-[#334155]'
                          }`}
                        >
                          {m.status}
                        </span>
                        {m.reason && (
                          <p className="text-[11px] text-[#344B73] mt-1">{m.reason}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveKavlingDateStatus(calKavlingId, m.iso, {
                            status: 'Tersedia',
                            reason: '',
                          })
                        }
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-[#DCE7F5] text-[#1D4ED8] hover:border-[#1D4ED8]"
                      >
                        Buka kembali
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                Tanggal terpilih · {calKavling?.name}
              </div>
              <h2 className="text-base font-bold text-[#0B1F4B] mt-1">
                {selectedWeekdayLabel}, {selectedDay.day} Juni 2026
              </h2>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B1F4B] mb-1.5">
                  Status {pageTitle.toLowerCase()} tanggal ini
                </label>
                <select
                  value={dayKavStatus}
                  onChange={(e) => setDayKavStatus(e.target.value as KavlingDayStatus)}
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#0B1F4B]"
                >
                  <option value="Tersedia">Tersedia (Buka booking)</option>
                  <option value="Maintenance">Maintenance / Perawatan</option>
                  <option value="Ditutup">Ditutup (Kejadian tak terduga)</option>
                  <option value="Penuh Manual">Penuh Manual (Blokir sementara)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                  Alasan / catatan status
                </label>
                <input
                  type="text"
                  value={dayStatusReason}
                  onChange={(e) => setDayStatusReason(e.target.value)}
                  placeholder="Misal: Perbaikan dek, pohon tumbang, cuaca..."
                  className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs text-[#0F1E3D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Harga {calKavling?.name} (Rp)
              </label>
              <input
                type="number"
                step={10000}
                value={dayPrice}
                onChange={(e) => setDayPrice(Number(e.target.value) || 0)}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Minimum stay (malam)
              </label>
              <input
                type="number"
                min={1}
                value={dayMinStay}
                onChange={(e) => setDayMinStay(Number(e.target.value) || 1)}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm font-mono-tabular text-[#0F1E3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Catatan tanggal
              </label>
              <input
                type="text"
                value={dayNote}
                onChange={(e) => setDayNote(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onSaveCalendarDay({
                  ...selectedDay,
                  pinus01Price:
                    calKavling?.id === 'pinus-01'
                      ? dayPrice
                      : Math.round(dayPrice / Math.max(calPriceRatio, 0.1)),
                  minStay: dayMinStay,
                  note: dayNote,
                });
                onSaveKavlingDateStatus(calKavlingId, selectedIso, {
                  status: dayKavStatus,
                  reason: dayStatusReason.trim(),
                });
              }}
              className="w-full h-10 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
            >
              Simpan harga &amp; status tanggal
            </button>
          </aside>
        </div>
      )}

      {subTab === 'tax' && (
        <TaxPanelCard
          title={`Pajak & Aturan Harga ${pageTitle}`}
          subtitle={`Atur pajak weekday & weekend (% atau nominal Rp) serta service charge untuk ${pageTitle.toLowerCase()}.`}
          taxSettings={taxSettings}
          onSaveTax={onSaveTaxSettings}
          onApplyAllLabel={`Terapkan ke semua ${pageTitle.toLowerCase()}`}
          onApplyAll={onApplyTaxToAllKavlings}
        />
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/35 flex justify-end">
          <div className="bg-white w-full max-w-[420px] h-full border-l border-[#E0E9F6] rounded-l-[20px] shadow-[0_6px_24px_rgba(12,34,88,0.14)] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0B1F4B]">{selected.name}</h2>
                <p className="text-xs text-[#647DA6]">
                  {selected.lahan} · {selected.spot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerId(null)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <AreaPhotoPreview photoUrl={selected.photoUrl} title={selected.name} />
              <div className="bg-[#F4F8FD] border border-[#E0E9F6] rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Kapasitas</span>
                  <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                    {selected.capacity} orang
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Harga Weekday/malam</span>
                  <span className="font-mono-tabular font-bold text-[#0B1F4B]">
                    {formatRupiahNoSpace(selected.pricePerNight)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Harga Weekend/malam</span>
                  <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                    {formatRupiahNoSpace(
                      selected.weekendPrice ?? Math.round(selected.pricePerNight * 1.2)
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Harga Libur/malam</span>
                  <span className="font-mono-tabular font-semibold text-[#B45309]">
                    {formatRupiahNoSpace(
                      selected.holidayPrice ?? Math.round(selected.pricePerNight * 1.35)
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Pajak</span>
                  <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                    {formatTaxBadge(
                      selected.weekdayTaxMode || 'Persen',
                      selected.weekdayTaxValue ?? selected.taxPct ?? taxSettings.weekdayTaxValue ?? 0,
                      selected.weekendTaxMode || 'Persen',
                      selected.weekendTaxValue ?? selected.taxPct ?? taxSettings.weekendTaxValue ?? 0,
                      selected.taxIncluded ?? taxSettings.taxIncluded
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Sisa slot</span>
                  <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                    {selected.remainingSlots}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                  {fasLabel} unit
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selected.features.map((f) => (
                    <span
                      key={f}
                      className="inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              {selected.notes && (
                <div className="p-3.5 rounded-xl border border-[#E0E9F6] text-xs text-[#344B73]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] block mb-1">
                    Catatan
                  </span>
                  {selected.notes}
                </div>
              )}
            </div>
            <div className="p-4 border-t border-[#EEF4FC] bg-[#F4F8FD] flex gap-2">
              <button
                type="button"
                onClick={() => {
                  openEdit(selected);
                  setDrawerId(null);
                }}
                className="flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white"
              >
                Ubah tarif &amp; {pageTitle.toLowerCase()}
              </button>
              <button
                type="button"
                onClick={() => onToggleKavlingActive(selected.id)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]"
              >
                {selected.active === false ? 'Aktifkan' : 'Nonaktifkan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-lg shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                {editId ? `Ubah ${pageTitle.toLowerCase()} & tarif` : `Tambah ${pageTitle.toLowerCase()}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[82vh] overflow-y-auto">
              <PhotoUploaderField
                photoUrl={formPhotoUrl}
                title={formName || pageTitle}
                subtitle={formSpotKey}
                variant="kavling"
                onChange={setFormPhotoUrl}
              />

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                  Nama {pageTitle.toLowerCase()}
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    {lahanLabel} · {spotLabel}
                  </label>
                  <select
                    value={formSpotKey}
                    onChange={(e) => setFormSpotKey(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm"
                  >
                    {spots.map((s) => (
                      <option key={s.id} value={`${s.lahanName} · ${s.name}`}>
                        {s.lahanName} · {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Kapasitas
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formCap}
                    onChange={(e) => setFormCap(Number(e.target.value) || 1)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#647DA6] mb-1">
                    Weekday (Rp)
                  </label>
                  <input
                    type="number"
                    step={10000}
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-2.5 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1D4ED8] mb-1">
                    Weekend (Rp)
                  </label>
                  <input
                    type="number"
                    step={10000}
                    value={formWeekendPrice}
                    onChange={(e) => setFormWeekendPrice(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-lg border border-[#C7DDFC] bg-[#F8FBFF] px-2.5 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B45309] mb-1">
                    Libur (Rp)
                  </label>
                  <input
                    type="number"
                    step={10000}
                    value={formHolidayPrice}
                    onChange={(e) => setFormHolidayPrice(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-2.5 text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <WeekdayWeekendTaxFields
                wdMode={formWdTaxMode}
                wdVal={formWdTaxVal}
                weMode={formWeTaxMode}
                weVal={formWeTaxVal}
                included={formTaxIncluded}
                onChange={(next) => {
                  setFormWdTaxMode(next.wdMode);
                  setFormWdTaxVal(next.wdVal);
                  setFormWeTaxMode(next.weMode);
                  setFormWeTaxVal(next.weVal);
                  setFormTaxIncluded(next.included);
                }}
              />

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                  {fasLabel}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {facilities.map((fac) => {
                    const checked = formFeatures.includes(fac.name);
                    return (
                      <label
                        key={fac.id}
                        className="flex items-center gap-2 text-xs text-[#344B73] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setFormFeatures((prev) =>
                              checked
                                ? prev.filter((x) => x !== fac.name)
                                : [...prev, fac.name]
                            )
                          }
                        />
                        <span>{fac.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                  Catatan
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE7F5] p-2.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#DCE7F5] text-[#344B73]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 4 — PAKET (SPOT, FASILITAS + HARGA, KAPASITAS, EXTRA CHARGE & BED, PAJAK)
========================================================= */
interface PaketViewProps {
  packages: PackageOption[];
  spots: SpotItem[];
  facilities: FacilityItem[];
  taxSettings: PricingTaxSettings;
  navLabels?: NavigationLabelsSettings;
  onSavePackage: (pkg: PackageOption, isNew: boolean) => void;
  onTogglePackagePublic: (id: string) => void;
  onSaveTaxSettings: (next: PricingTaxSettings) => void;
  onApplyTaxToAllPackages: (next: PricingTaxSettings) => void;
}

export const PaketView: React.FC<PaketViewProps> = ({
  packages,
  spots,
  facilities,
  taxSettings,
  navLabels,
  onSavePackage,
  onTogglePackagePublic,
  onSaveTaxSettings,
  onApplyTaxToAllPackages,
}) => {
  const [subTab, setSubTab] = React.useState<'list' | 'tax'>('list');
  const [spotFilter, setSpotFilter] = React.useState<string>('Semua');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editId, setEditId] = React.useState<string | null>(null);

  const [formName, setFormName] = React.useState('');
  const [formBadge, setFormBadge] = React.useState('');
  const [formPrice, setFormPrice] = React.useState(150000);
  const [formWeekendPrice, setFormWeekendPrice] = React.useState(180000);
  const [formWdTaxMode, setFormWdTaxMode] = React.useState<TaxMode>('Persen');
  const [formWdTaxVal, setFormWdTaxVal] = React.useState(10);
  const [formWeTaxMode, setFormWeTaxMode] = React.useState<TaxMode>('Persen');
  const [formWeTaxVal, setFormWeTaxVal] = React.useState(11);
  const [formTaxIncluded, setFormTaxIncluded] = React.useState(false);

  const [formDesc, setFormDesc] = React.useState('');
  const [formItems, setFormItems] = React.useState<string[]>([]);
  const [formShowPublic, setFormShowPublic] = React.useState(true);
  const [newItemText, setNewItemText] = React.useState('');

  // Penempatan spot & fasilitas
  const [formAllSpots, setFormAllSpots] = React.useState(true);
  const [formAllowedSpots, setFormAllowedSpots] = React.useState<string[]>([]);
  const [formFacilityIds, setFormFacilityIds] = React.useState<string[]>([]);
  const [facilitySearch, setFacilitySearch] = React.useState('');
  const [facilityCategoryFilter, setFacilityCategoryFilter] = React.useState('Semua');

  // Batas tamu & extra charge + extra bed
  const [formMinGuests, setFormMinGuests] = React.useState(1);
  const [formMaxGuests, setFormMaxGuests] = React.useState(6);
  const [formIncludedGuests, setFormIncludedGuests] = React.useState(4);
  const [formExtraEnabled, setFormExtraEnabled] = React.useState(true);
  const [formExtraWdPrice, setFormExtraWdPrice] = React.useState(50000);
  const [formExtraWePrice, setFormExtraWePrice] = React.useState(65000);
  const [formIncludeExtraBed, setFormIncludeExtraBed] = React.useState(true);
  const [formBedWdPrice, setFormBedWdPrice] = React.useState(50000);
  const [formBedWePrice, setFormBedWePrice] = React.useState(65000);
  const [formExtraWdTaxMode, setFormExtraWdTaxMode] = React.useState<TaxMode>('Persen');
  const [formExtraWdTaxVal, setFormExtraWdTaxVal] = React.useState(10);
  const [formExtraWeTaxMode, setFormExtraWeTaxMode] = React.useState<TaxMode>('Persen');
  const [formExtraWeTaxVal, setFormExtraWeTaxVal] = React.useState(11);
  const [formExtraTaxIncl, setFormExtraTaxIncl] = React.useState(false);

  const masterGroup = navLabels?.groups.masterCamp || 'Master Camp';
  const paketTitle = navLabels?.titles.paket || 'Paket';
  const spotLabel = navLabels?.titles.spot || 'Spot';
  const fasLabel = navLabels?.titles.fasilitas || 'Fasilitas';

  const openEdit = (p: PackageOption) => {
    setEditId(p.id);
    setFormName(p.name);
    setFormBadge(p.badge || '');
    setFormPrice(p.pricePerNight);
    setFormWeekendPrice(
      p.weekendPrice ??
        (p.pricePerNight === 0 ? 0 : Math.round(p.pricePerNight * 1.2))
    );
    setFormWdTaxMode(p.weekdayTaxMode ?? taxSettings.weekdayTaxMode ?? 'Persen');
    setFormWdTaxVal(p.weekdayTaxValue ?? p.taxPct ?? taxSettings.weekdayTaxValue ?? 0);
    setFormWeTaxMode(p.weekendTaxMode ?? taxSettings.weekendTaxMode ?? 'Persen');
    setFormWeTaxVal(p.weekendTaxValue ?? p.taxPct ?? taxSettings.weekendTaxValue ?? 0);
    setFormTaxIncluded(p.taxIncluded ?? taxSettings.taxIncluded);

    setFormDesc(p.description);
    setFormItems(p.items ? [...p.items] : []);
    setFormShowPublic(p.showPublic !== false);

    const hasSpotLimit = Boolean(p.allowedSpots && p.allowedSpots.length > 0);
    setFormAllSpots(!hasSpotLimit);
    setFormAllowedSpots(p.allowedSpots ? [...p.allowedSpots] : []);
    setFormFacilityIds(p.facilityIds ? [...p.facilityIds] : []);
    setFacilitySearch('');
    setFacilityCategoryFilter('Semua');

    setFormMinGuests(p.minGuests ?? 1);
    setFormMaxGuests(p.maxGuests ?? 6);
    setFormIncludedGuests(p.includedGuests ?? 4);
    setFormExtraEnabled(p.extraPersonChargeEnabled ?? true);
    setFormExtraWdPrice(p.extraPersonWeekdayPrice ?? 50000);
    setFormExtraWePrice(p.extraPersonWeekendPrice ?? 65000);
    setFormIncludeExtraBed(p.extraPersonIncludeExtraBed ?? true);
    setFormBedWdPrice(p.extraBedWeekdayPrice ?? 50000);
    setFormBedWePrice(p.extraBedWeekendPrice ?? 65000);
    setFormExtraWdTaxMode(p.extraChargeWeekdayTaxMode ?? 'Persen');
    setFormExtraWdTaxVal(p.extraChargeWeekdayTaxValue ?? 10);
    setFormExtraWeTaxMode(p.extraChargeWeekendTaxMode ?? 'Persen');
    setFormExtraWeTaxVal(p.extraChargeWeekendTaxValue ?? 11);
    setFormExtraTaxIncl(p.extraChargeTaxIncluded ?? false);

    setModalOpen(true);
  };

  const openNew = () => {
    setEditId(null);
    setFormName('');
    setFormBadge('');
    setFormPrice(200000);
    setFormWeekendPrice(240000);
    setFormWdTaxMode(taxSettings.weekdayTaxMode ?? 'Persen');
    setFormWdTaxVal(taxSettings.weekdayTaxValue ?? taxSettings.taxPct);
    setFormWeTaxMode(taxSettings.weekendTaxMode ?? 'Persen');
    setFormWeTaxVal(taxSettings.weekendTaxValue ?? taxSettings.taxPct);
    setFormTaxIncluded(taxSettings.taxIncluded);
    setFormDesc('');
    setFormItems(['1 tenda dome', '2 matras']);
    setFormShowPublic(true);
    setFormAllSpots(true);
    setFormAllowedSpots([]);
    setFormFacilityIds([]);
    setFacilitySearch('');
    setFacilityCategoryFilter('Semua');
    setFormMinGuests(1);
    setFormMaxGuests(6);
    setFormIncludedGuests(4);
    setFormExtraEnabled(true);
    setFormExtraWdPrice(50000);
    setFormExtraWePrice(65000);
    setFormIncludeExtraBed(true);
    setFormBedWdPrice(50000);
    setFormBedWePrice(65000);
    setFormExtraWdTaxMode('Persen');
    setFormExtraWdTaxVal(10);
    setFormExtraWeTaxMode('Persen');
    setFormExtraWeTaxVal(11);
    setFormExtraTaxIncl(false);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const minG = Math.max(1, formMinGuests);
    const maxG = Math.max(minG, formMaxGuests);
    const inclG = Math.min(maxG, Math.max(1, formIncludedGuests));
    onSavePackage(
      {
        id: editId || `pkg-${Date.now()}`,
        name: formName.trim(),
        pricePerNight: formPrice,
        weekendPrice: formWeekendPrice,
        taxPct: formWdTaxMode === 'Persen' ? formWdTaxVal : 0,
        weekdayTaxMode: formWdTaxMode,
        weekdayTaxValue: formWdTaxVal,
        weekendTaxMode: formWeTaxMode,
        weekendTaxValue: formWeTaxVal,
        taxIncluded: formTaxIncluded,
        description: formDesc.trim(),
        badge: formBadge.trim() || undefined,
        items: formItems,
        showPublic: formShowPublic,
        allowedSpots: formAllSpots ? [] : formAllowedSpots,
        facilityIds: formFacilityIds,
        minGuests: minG,
        maxGuests: maxG,
        includedGuests: inclG,
        extraPersonChargeEnabled: formExtraEnabled,
        extraPersonWeekdayPrice: formExtraWdPrice,
        extraPersonWeekendPrice: formExtraWePrice,
        extraPersonIncludeExtraBed: formIncludeExtraBed,
        extraBedWeekdayPrice: formBedWdPrice,
        extraBedWeekendPrice: formBedWePrice,
        extraChargeWeekdayTaxMode: formExtraWdTaxMode,
        extraChargeWeekdayTaxValue: formExtraWdTaxVal,
        extraChargeWeekendTaxMode: formExtraWeTaxMode,
        extraChargeWeekendTaxValue: formExtraWeTaxVal,
        extraChargeTaxIncluded: formExtraTaxIncl,
      },
      !editId
    );
    setModalOpen(false);
  };

  const filteredPackages = packages.filter((p) => {
    if (spotFilter === 'Semua') return true;
    if (!p.allowedSpots || p.allowedSpots.length === 0) return true;
    return p.allowedSpots.includes(spotFilter);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / {masterGroup} / {paketTitle}
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            {paketTitle} &amp; Tarif
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Atur paket perlengkapan, penempatan {spotLabel.toLowerCase()}, {fasLabel.toLowerCase()}, batas tamu, extra charge, extra bed, dan pajak weekday/weekend.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          <span>Tambah {paketTitle.toLowerCase()}</span>
        </button>
      </div>

      {/* Sub-tab & Filter Spot */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-2 shadow-[0_2px_10px_rgba(12,34,88,0.04)] inline-flex flex-wrap gap-1">
          {(
            [
              { id: 'list', label: `Daftar ${paketTitle.toLowerCase()}` },
              { id: 'tax', label: `Pajak & tarif ${paketTitle.toLowerCase()}` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                subTab === t.id
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#344B73] hover:text-[#0B1F4B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'list' && (
          <div className="bg-white border border-[#E0E9F6] rounded-2xl p-1.5 inline-flex flex-wrap items-center gap-1">
            {['Semua', ...spots.map((s) => s.name)].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpotFilter(sp)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  spotFilter === sp
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
                    : 'text-[#344B73] hover:text-[#0B1F4B]'
                }`}
              >
                {sp === 'Semua' ? `Semua ${spotLabel}` : sp}
              </button>
            ))}
          </div>
        )}
      </div>

      {subTab === 'tax' && (
        <TaxPanelCard
          title={`Pajak ${paketTitle}`}
          subtitle="Atur pajak weekday & weekend (% atau nominal Rp) lalu terapkan ke seluruh paket."
          taxSettings={taxSettings}
          onSaveTax={onSaveTaxSettings}
          onApplyAllLabel="Terapkan ke semua paket"
          onApplyAll={onApplyTaxToAllPackages}
        />
      )}

      {subTab === 'list' && (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPackages.map((p) => {
            const weekendVal =
              p.weekendPrice ??
              (p.pricePerNight === 0 ? 0 : Math.round(p.pricePerNight * 1.2));
            const attachedFacilities = (p.facilityIds || [])
              .map((fid) => facilities.find((f) => f.id === fid))
              .filter(Boolean) as FacilityItem[];

            return (
              <article
                key={p.id}
                className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-[#0B1F4B]">{p.name}</h2>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {p.allowedSpots && p.allowedSpots.length > 0 ? (
                          p.allowedSpots.map((sp) => (
                            <span
                              key={sp}
                              className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]"
                            >
                              {sp}
                            </span>
                          ))
                        ) : (
                          <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold bg-[#F4F8FD] text-[#344B73] border border-[#DCE7F5]">
                            Semua {spotLabel}
                          </span>
                        )}
                      </div>
                    </div>
                    {p.badge && (
                      <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC] shrink-0">
                        {p.badge}
                      </span>
                    )}
                  </div>

                  {/* Weekday & Weekend pricing grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6]">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#647DA6]">
                        Weekday
                      </div>
                      <div className="font-mono-tabular text-xs font-bold text-[#0B1F4B] mt-0.5">
                        {p.pricePerNight === 0
                          ? 'Gratis'
                          : formatRupiahNoSpace(p.pricePerNight)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#EFF6FF] border border-[#C7DDFC]">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#1D4ED8]">
                        Weekend
                      </div>
                      <div className="font-mono-tabular text-xs font-bold text-[#1D4ED8] mt-0.5">
                        {weekendVal === 0
                          ? 'Gratis'
                          : formatRupiahNoSpace(weekendVal)}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] font-medium text-[#647DA6]">
                    Pajak paket:{' '}
                    <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                      {formatTaxBadge(
                        p.weekdayTaxMode ?? taxSettings.weekdayTaxMode,
                        p.weekdayTaxValue ?? p.taxPct ?? taxSettings.weekdayTaxValue,
                        p.weekendTaxMode ?? taxSettings.weekendTaxMode,
                        p.weekendTaxValue ?? p.taxPct ?? taxSettings.weekendTaxValue,
                        p.taxIncluded ?? taxSettings.taxIncluded
                      )}
                    </span>
                  </div>

                  {/* Kapasitas & Extra Charge */}
                  <div className="p-3 rounded-xl bg-[#F8FBFF] border border-[#E0E9F6] space-y-1 text-[11px]">
                    <div className="flex items-center justify-between text-[#0B1F4B] font-semibold">
                      <span>Kapasitas tamu</span>
                      <span className="font-mono-tabular">
                        Min {p.minGuests ?? 1} · Maks {p.maxGuests ?? 6} org (incl. {p.includedGuests ?? 4})
                      </span>
                    </div>
                    {p.extraPersonChargeEnabled ? (
                      <>
                        <div className="flex items-center justify-between text-[#344B73]">
                          <span>Extra person (WD/WE)</span>
                          <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                            {formatRupiahNoSpace(p.extraPersonWeekdayPrice ?? 0)} / {formatRupiahNoSpace(p.extraPersonWeekendPrice ?? 0)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[#344B73]">
                          <span>Extra Bed</span>
                          <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
                            {p.extraPersonIncludeExtraBed
                              ? `Ya (+${formatRupiahNoSpace(p.extraBedWeekdayPrice ?? 0)} / ${formatRupiahNoSpace(p.extraBedWeekendPrice ?? 0)})`
                              : 'Tanpa extra bed'}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#647DA6]">
                          Pajak extra:{' '}
                          <span className="font-mono-tabular font-semibold text-[#344B73]">
                            {formatTaxBadge(
                              p.extraChargeWeekdayTaxMode ?? 'Persen',
                              p.extraChargeWeekdayTaxValue ?? 0,
                              p.extraChargeWeekendTaxMode ?? 'Persen',
                              p.extraChargeWeekendTaxValue ?? 0,
                              p.extraChargeTaxIncluded
                            )}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-[#647DA6]">Extra charge orang: Nonaktif</div>
                    )}
                  </div>

                  {/* Fasilitas dalam paket beserta harganya */}
                  {attachedFacilities.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#647DA6]">
                        {fasLabel} termasuk ({attachedFacilities.length})
                      </div>
                      <div className="space-y-1">
                        {attachedFacilities.map((f) => {
                          const hasPrice = f.isRentable && (f.weekdayPrice ?? 0) > 0;
                          return (
                            <div
                              key={f.id}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#F4F8FD] border border-[#E0E9F6] text-[11px]"
                            >
                              <span className="font-medium text-[#0B1F4B] truncate">
                                {f.name}
                              </span>
                              <span className="font-mono-tabular font-semibold text-[#1D4ED8] shrink-0">
                                {hasPrice
                                  ? `${formatRupiahNoSpace(f.weekdayPrice || 0)}/${f.unitLabel || 'paket'}`
                                  : 'Termasuk'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-[#647DA6] leading-relaxed">
                    {p.description}
                  </p>

                  {p.items && p.items.length > 0 && (
                    <ul className="space-y-1 pt-1 text-xs text-[#344B73]">
                      {p.items.map((it) => (
                        <li key={it} className="flex items-center gap-2">
                          <span className="w-1 h-1 rounded-full bg-[#1D4ED8] shrink-0" />
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-3 border-t border-[#EEF4FC] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onTogglePackagePublic(p.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#344B73]"
                  >
                    {p.showPublic !== false ? (
                      <ToggleRight className="w-5 h-5 text-[#1D4ED8]" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-[#647DA6]" />
                    )}
                    <span>Publik</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                  >
                    Ubah paket &amp; tarif
                  </button>
                </div>
              </article>
            );
          })}

          {/* Kartu Dashed Tambah Paket */}
          <button
            type="button"
            onClick={openNew}
            className="min-h-[240px] rounded-2xl border border-dashed border-[#B9D0F2] bg-[#F8FBFF] hover:border-[#1D4ED8] transition-colors flex flex-col items-center justify-center gap-2 p-5 text-center"
          >
            <span className="w-10 h-10 rounded-xl bg-white border border-[#DCE7F5] text-[#1D4ED8] flex items-center justify-center">
              <Plus className="w-5 h-5" strokeWidth={1.8} />
            </span>
            <span className="text-xs font-bold text-[#0B1F4B]">Tambah {paketTitle.toLowerCase()}</span>
            <span className="text-[11px] text-[#647DA6]">
              Atur tarif weekday/weekend, penempatan {spotLabel.toLowerCase()}, {fasLabel.toLowerCase()}, &amp; extra charge
            </span>
          </button>
        </section>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-2xl shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                {editId ? `Ubah ${paketTitle.toLowerCase()} & aturan` : `Tambah ${paketTitle.toLowerCase()}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Nama paket
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Badge (opsional)
                  </label>
                  <input
                    type="text"
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value)}
                    placeholder="Populer"
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Weekday/malam (Rp)
                  </label>
                  <input
                    type="number"
                    step={25000}
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] mb-1">
                    Weekend/malam (Rp)
                  </label>
                  <input
                    type="number"
                    step={25000}
                    value={formWeekendPrice}
                    onChange={(e) => setFormWeekendPrice(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-lg border border-[#C7DDFC] bg-[#F8FBFF] px-3 text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <WeekdayWeekendTaxFields
                title="Pajak paket"
                wdMode={formWdTaxMode}
                wdVal={formWdTaxVal}
                weMode={formWeTaxMode}
                weVal={formWeTaxVal}
                included={formTaxIncluded}
                onChange={(next) => {
                  setFormWdTaxMode(next.wdMode);
                  setFormWdTaxVal(next.wdVal);
                  setFormWeTaxMode(next.weMode);
                  setFormWeTaxVal(next.weVal);
                  setFormTaxIncluded(next.included);
                }}
              />

              {/* Penempatan Spot */}
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] border border-[#DCE7F5] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B1F4B]">
                    Penempatan {spotLabel}
                  </span>
                  <div className="inline-flex rounded-lg border border-[#DCE7F5] bg-white p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setFormAllSpots(true)}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        formAllSpots ? 'bg-[#1D4ED8] text-white' : 'text-[#344B73]'
                      }`}
                    >
                      Semua {spotLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormAllSpots(false)}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        !formAllSpots ? 'bg-[#1D4ED8] text-white' : 'text-[#344B73]'
                      }`}
                    >
                      Pilih {spotLabel} tertentu
                    </button>
                  </div>
                </div>
                {!formAllSpots && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {spots.map((sp) => {
                      const checked = formAllowedSpots.includes(sp.name);
                      return (
                        <label
                          key={sp.id}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer ${
                            checked
                              ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#0B1F4B] font-semibold'
                              : 'bg-white border-[#DCE7F5] text-[#344B73]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setFormAllowedSpots((prev) =>
                                checked
                                  ? prev.filter((x) => x !== sp.name)
                                  : [...prev, sp.name]
                              )
                            }
                          />
                          <span className="truncate">{sp.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Batas Tamu & Extra Charge + Extra Bed */}
              <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B1F4B]">
                    Jumlah Tamu &amp; Extra Charge
                  </span>
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formExtraEnabled}
                      onChange={(e) => setFormExtraEnabled(e.target.checked)}
                    />
                    <span>Aktifkan extra charge orang</span>
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#647DA6] mb-1">
                      Minimal orang
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formMinGuests}
                      onChange={(e) => setFormMinGuests(Math.max(1, Number(e.target.value) || 1))}
                      className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#647DA6] mb-1">
                      Termasuk di paket
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formIncludedGuests}
                      onChange={(e) => setFormIncludedGuests(Math.max(1, Number(e.target.value) || 1))}
                      className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-[#647DA6] mb-1">
                      Maksimal orang
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formMaxGuests}
                      onChange={(e) => setFormMaxGuests(Math.max(1, Number(e.target.value) || 1))}
                      className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs font-mono-tabular"
                    />
                  </div>
                </div>

                {formExtraEnabled && (
                  <div className="space-y-3 pt-2 border-t border-[#DCE7F5]">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase text-[#647DA6] mb-1">
                          Extra charge/orang Weekday (Rp)
                        </label>
                        <input
                          type="number"
                          step={5000}
                          value={formExtraWdPrice}
                          onChange={(e) => setFormExtraWdPrice(Math.max(0, Number(e.target.value) || 0))}
                          className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase text-[#1D4ED8] mb-1">
                          Extra charge/orang Weekend (Rp)
                        </label>
                        <input
                          type="number"
                          step={5000}
                          value={formExtraWePrice}
                          onChange={(e) => setFormExtraWePrice(Math.max(0, Number(e.target.value) || 0))}
                          className="h-9 w-full rounded-lg border border-[#C7DDFC] bg-white px-2.5 text-xs font-mono-tabular"
                        />
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white border border-[#DCE7F5] space-y-2">
                      <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1F4B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formIncludeExtraBed}
                          onChange={(e) => setFormIncludeExtraBed(e.target.checked)}
                        />
                        <span>Sertakan Extra Bed saat ada tambahan tamu</span>
                      </label>
                      {formIncludeExtraBed && (
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10px] font-semibold uppercase text-[#647DA6] mb-1">
                              Harga Extra Bed Weekday (Rp)
                            </label>
                            <input
                              type="number"
                              step={5000}
                              value={formBedWdPrice}
                              onChange={(e) => setFormBedWdPrice(Math.max(0, Number(e.target.value) || 0))}
                              className="h-9 w-full rounded-lg border border-[#DCE7F5] px-2.5 text-xs font-mono-tabular"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold uppercase text-[#1D4ED8] mb-1">
                              Harga Extra Bed Weekend (Rp)
                            </label>
                            <input
                              type="number"
                              step={5000}
                              value={formBedWePrice}
                              onChange={(e) => setFormBedWePrice(Math.max(0, Number(e.target.value) || 0))}
                              className="h-9 w-full rounded-lg border border-[#C7DDFC] bg-[#F8FBFF] px-2.5 text-xs font-mono-tabular"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <WeekdayWeekendTaxFields
                      title="Pajak Extra Charge & Extra Bed"
                      wdMode={formExtraWdTaxMode}
                      wdVal={formExtraWdTaxVal}
                      weMode={formExtraWeTaxMode}
                      weVal={formExtraWeTaxVal}
                      included={formExtraTaxIncl}
                      onChange={(next) => {
                        setFormExtraWdTaxMode(next.wdMode);
                        setFormExtraWdTaxVal(next.wdVal);
                        setFormExtraWeTaxMode(next.weMode);
                        setFormExtraWeTaxVal(next.weVal);
                        setFormExtraTaxIncl(next.included);
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Cantumkan Fasilitas & Harganya (Search + Filter Kategori) */}
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] border border-[#DCE7F5] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B1F4B]">
                    Cantumkan {fasLabel} dalam paket (beserta harga)
                  </label>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-mono-tabular font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#C7DDFC] px-2 py-0.5 rounded-md">
                      {formFacilityIds.length} terpilih
                    </span>
                    {formFacilityIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFormFacilityIds([])}
                        className="text-[#B91C1C] font-semibold hover:underline"
                      >
                        Kosongkan
                      </button>
                    )}
                  </div>
                </div>

                {/* Daftar Fasilitas Terpilih */}
                {formFacilityIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formFacilityIds.map((fid) => {
                      const fac = facilities.find((f) => f.id === fid);
                      if (!fac) return null;
                      const hasPrice = fac.isRentable && (fac.weekdayPrice ?? 0) > 0;
                      return (
                        <span
                          key={fac.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#C7DDFC] text-xs text-[#0B1F4B]"
                        >
                          <span className="font-semibold">{fac.name}</span>
                          <span className="font-mono-tabular text-[11px] font-semibold text-[#1D4ED8]">
                            {hasPrice
                              ? `${formatRupiahNoSpace(fac.weekdayPrice || 0)}/${fac.unitLabel || 'paket'}`
                              : 'Gratis'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setFormFacilityIds((prev) => prev.filter((id) => id !== fac.id))
                            }
                            aria-label={`Hapus ${fac.name}`}
                            className="text-[#647DA6] hover:text-[#B91C1C] ml-0.5"
                          >
                            <X className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Search Bar & Filter Kategori */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_170px] gap-2">
                  <div className="relative">
                    <Search
                      className="w-3.5 h-3.5 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.8}
                    />
                    <input
                      type="text"
                      value={facilitySearch}
                      onChange={(e) => setFacilitySearch(e.target.value)}
                      placeholder={`Cari ${fasLabel.toLowerCase()} (nama atau kategori)...`}
                      className="h-9 w-full rounded-lg border border-[#DCE7F5] bg-white pl-8 pr-8 text-xs text-[#0B1F4B] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
                    />
                    {facilitySearch && (
                      <button
                        type="button"
                        onClick={() => setFacilitySearch('')}
                        aria-label="Hapus pencarian fasilitas"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#647DA6] hover:text-[#0B1F4B]"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </button>
                    )}
                  </div>
                  <select
                    value={facilityCategoryFilter}
                    onChange={(e) => setFacilityCategoryFilter(e.target.value)}
                    className="h-9 rounded-lg border border-[#DCE7F5] bg-white px-2.5 text-xs text-[#344B73]"
                  >
                    <option value="Semua">Semua kategori</option>
                    {Array.from(new Set(facilities.map((f) => f.category || 'Umum'))).map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    )}
                  </select>
                </div>

                {/* Hasil Pencarian Fasilitas */}
                {(() => {
                  const fq = facilitySearch.trim().toLowerCase();
                  const matchedFacilities = facilities.filter((fac) => {
                    if (
                      facilityCategoryFilter !== 'Semua' &&
                      (fac.category || 'Umum') !== facilityCategoryFilter
                    ) {
                      return false;
                    }
                    if (!fq) return true;
                    const hay = `${fac.name} ${fac.category || ''} ${fac.description || ''}`.toLowerCase();
                    return hay.includes(fq);
                  });

                  return (
                    <div className="rounded-xl border border-[#DCE7F5] bg-white overflow-hidden">
                      <div className="px-3 py-1.5 bg-[#F4F8FD] border-b border-[#EEF4FC] flex items-center justify-between text-[10px] font-semibold text-[#647DA6]">
                        <span>
                          Menampilkan {matchedFacilities.length} dari {facilities.length}{' '}
                          {fasLabel.toLowerCase()}
                        </span>
                        <span>Klik baris untuk tambah / hapus</span>
                      </div>
                      {matchedFacilities.length === 0 ? (
                        <div className="p-4 text-center text-xs text-[#647DA6]">
                          Tidak ada {fasLabel.toLowerCase()} yang cocok dengan &ldquo;{facilitySearch}&rdquo;.
                        </div>
                      ) : (
                        <div className="max-h-44 overflow-y-auto divide-y divide-[#EEF4FC]">
                          {matchedFacilities.map((fac) => {
                            const selected = formFacilityIds.includes(fac.id);
                            const hasPrice = fac.isRentable && (fac.weekdayPrice ?? 0) > 0;
                            const unit = fac.unitLabel || 'paket';
                            return (
                              <button
                                key={fac.id}
                                type="button"
                                onClick={() =>
                                  setFormFacilityIds((prev) =>
                                    selected
                                      ? prev.filter((id) => id !== fac.id)
                                      : [...prev, fac.id]
                                  )
                                }
                                className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2.5 text-xs transition-colors ${
                                  selected
                                    ? 'bg-[#EFF6FF] text-[#0B1F4B]'
                                    : 'bg-white text-[#344B73] hover:bg-[#F8FBFF]'
                                }`}
                              >
                                <div className="min-w-0 flex items-center gap-2.5">
                                  <span
                                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                      selected
                                        ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                        : 'bg-white border-[#B9D0F2]'
                                    }`}
                                  >
                                    {selected && <Check className="w-3 h-3" strokeWidth={2.4} />}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-semibold text-[#0B1F4B] truncate">
                                        {fac.name}
                                      </span>
                                      <span className="px-1.5 py-0.5 rounded bg-[#F4F8FD] border border-[#DCE7F5] text-[10px] text-[#647DA6]">
                                        {fac.category || 'Umum'}
                                      </span>
                                      {fac.status === 'Nonaktif' && (
                                        <span className="px-1.5 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[10px] text-[#B91C1C]">
                                          Nonaktif
                                        </span>
                                      )}
                                    </div>
                                    {fac.description && (
                                      <div className="text-[10px] text-[#647DA6] truncate max-w-[320px]">
                                        {fac.description}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="text-right shrink-0">
                                  <div className="font-mono-tabular text-[11px] font-bold text-[#1D4ED8]">
                                    {hasPrice
                                      ? `${formatRupiahNoSpace(fac.weekdayPrice || 0)}/${unit}`
                                      : 'Gratis'}
                                  </div>
                                  {hasPrice &&
                                    (fac.weekendPrice ?? 0) !== (fac.weekdayPrice ?? 0) && (
                                      <div className="font-mono-tabular text-[10px] text-[#647DA6]">
                                        WE {formatRupiahNoSpace(fac.weekendPrice || 0)}
                                      </div>
                                    )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                  Deskripsi
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE7F5] p-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                  Isi perlengkapan paket
                </label>
                <div className="space-y-1.5 mb-2">
                  {formItems.map((it, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 text-xs bg-[#F4F8FD] px-2.5 py-1.5 rounded-lg">
                      <span>{it}</span>
                      <button
                        type="button"
                        onClick={() => setFormItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    placeholder="Tambah item isi paket..."
                    className="h-9 flex-1 rounded-lg border border-[#DCE7F5] px-2.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newItemText.trim()) return;
                      setFormItems((prev) => [...prev, newItemText.trim()]);
                      setNewItemText('');
                    }}
                    className="px-3 h-9 rounded-lg text-xs font-semibold border border-[#DCE7F5] text-[#1D4ED8]"
                  >
                    Tambah
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#344B73] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formShowPublic}
                  onChange={(e) => setFormShowPublic(e.target.checked)}
                />
                <span>Tampil di halaman publik</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#DCE7F5] text-[#344B73]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 5 — FASILITAS (KATEGORI MULTI-WISATA, HARGA OPSIONAL, PAJAK WEEKDAY/WEEKEND)
========================================================= */
export interface SaveFacilityPayload {
  editId?: string | null;
  kind: 'Fasilitas kavling' | 'Tenda' | 'Alat sewa' | string;
  name: string;
  category?: string;
  isRentable?: boolean;
  stock: number;
  weekdayPrice: number;
  weekendPrice: number;
  unitLabel: 'malam' | 'paket' | 'orang';
  weekdayTaxMode: TaxMode;
  weekdayTaxValue: number;
  weekendTaxMode: TaxMode;
  weekendTaxValue: number;
  taxIncluded: boolean;
  description?: string;
}

interface FasilitasViewProps {
  facilities: FacilityItem[];
  equipment: EquipmentItem[];
  facilityCategories: string[];
  taxSettings: PricingTaxSettings;
  navLabels?: NavigationLabelsSettings;
  onSaveFacilityCategories: (categories: string[]) => void;
  onSaveFacilityOrEquipment: (payload: SaveFacilityPayload) => void;
  onToggleFacilityStatus: (id: string) => void;
  onToggleEquipmentStatus: (id: string) => void;
  onSaveTaxSettings: (next: PricingTaxSettings) => void;
  onApplyTaxToAllEquipment: (next: PricingTaxSettings) => void;
}

const TOURISM_CATEGORY_PRESETS: Record<string, string[]> = {
  'Camping & Alam': [
    'Utilitas Area',
    'Kenyamanan & Tidur',
    'Api & BBQ',
    'Perlengkapan Tenda',
    'Aktivitas Outdoor',
    'Parkir & Akses',
  ],
  'Villa & Glamping': [
    'Utilitas Kamar',
    'Kenyamanan & Tidur',
    'Kamar Mandi & Spa',
    'Kuliner & Sarapan',
    'Rekreasi & Kolam',
    'Parkir & Antar-Jemput',
  ],
  'Taman Wisata & Wahana': [
    'Fasilitas Umum',
    'Wahana & Aktivitas',
    'Sewa Perlengkapan',
    'Kuliner & Gazebo',
    'Foto & Dokumentasi',
    'Parkir & Tiket',
  ],
};

export const FasilitasView: React.FC<FasilitasViewProps> = ({
  facilities,
  equipment,
  facilityCategories,
  taxSettings,
  navLabels,
  onSaveFacilityCategories,
  onSaveFacilityOrEquipment,
  onToggleFacilityStatus,
  onToggleEquipmentStatus,
  onSaveTaxSettings,
  onApplyTaxToAllEquipment,
}) => {
  const [tab, setTab] = React.useState<'kavling' | 'alat' | 'tax'>('kavling');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('Semua');
  const [search, setSearch] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [catModalOpen, setCatModalOpen] = React.useState(false);
  const [catDraft, setCatDraft] = React.useState<string[]>(facilityCategories);
  const [newCatInput, setNewCatInput] = React.useState('');

  const [editId, setEditId] = React.useState<string | null>(null);
  const [formKind, setFormKind] = React.useState<'Fasilitas kavling' | 'Tenda' | 'Alat sewa'>('Fasilitas kavling');
  const [formName, setFormName] = React.useState('');
  const [formCategory, setFormCategory] = React.useState<string>(facilityCategories[0] || 'Umum');
  const [formIsRentable, setFormIsRentable] = React.useState(false);
  const [formStock, setFormStock] = React.useState(4);
  const [formWeekdayPrice, setFormWeekdayPrice] = React.useState(75000);
  const [formWeekendPrice, setFormWeekendPrice] = React.useState(90000);
  const [formUnitLabel, setFormUnitLabel] = React.useState<'malam' | 'paket' | 'orang'>('paket');
  const [formWdTaxMode, setFormWdTaxMode] = React.useState<TaxMode>('Persen');
  const [formWdTaxVal, setFormWdTaxVal] = React.useState(10);
  const [formWeTaxMode, setFormWeTaxMode] = React.useState<TaxMode>('Persen');
  const [formWeTaxVal, setFormWeTaxVal] = React.useState(11);
  const [formTaxIncluded, setFormTaxIncluded] = React.useState(false);
  const [formDesc, setFormDesc] = React.useState('');

  React.useEffect(() => {
    setCatDraft(facilityCategories);
  }, [facilityCategories]);

  const masterGroup = navLabels?.groups.masterCamp || 'Master Camp';
  const fasTitle = navLabels?.titles.fasilitas || 'Fasilitas';
  const kavLabel = navLabels?.titles.kavling || 'Kavling';

  const q = search.trim().toLowerCase();
  const filteredFacilities = facilities.filter((f) => {
    if (selectedCategory !== 'Semua' && (f.category || 'Umum') !== selectedCategory) {
      return false;
    }
    if (q && !f.name.toLowerCase().includes(q)) return false;
    return true;
  });

  const filteredEquipment = equipment.filter((eq) => {
    if (selectedCategory !== 'Semua' && (eq.type || 'Alat sewa') !== selectedCategory) {
      return false;
    }
    if (q && !eq.name.toLowerCase().includes(q)) return false;
    return true;
  });

  const openAdd = () => {
    setEditId(null);
    const kind = tab === 'alat' ? 'Alat sewa' : 'Fasilitas kavling';
    setFormKind(kind);
    setFormCategory(
      selectedCategory !== 'Semua'
        ? selectedCategory
        : facilityCategories[0] || 'Fasilitas area'
    );
    setFormIsRentable(kind !== 'Fasilitas kavling');
    setFormStock(4);
    setFormWeekdayPrice(50000);
    setFormWeekendPrice(65000);
    setFormUnitLabel('paket');
    setFormWdTaxMode(taxSettings.weekdayTaxMode ?? 'Persen');
    setFormWdTaxVal(taxSettings.weekdayTaxValue ?? taxSettings.taxPct);
    setFormWeTaxMode(taxSettings.weekendTaxMode ?? 'Persen');
    setFormWeTaxVal(taxSettings.weekendTaxValue ?? taxSettings.taxPct);
    setFormTaxIncluded(taxSettings.taxIncluded);
    setFormName('');
    setFormDesc('');
    setModalOpen(true);
  };

  const openEditFacility = (f: FacilityItem) => {
    setEditId(f.id);
    setFormKind('Fasilitas kavling');
    setFormName(f.name);
    setFormCategory(f.category || facilityCategories[0] || 'Fasilitas area');
    setFormIsRentable(Boolean(f.isRentable));
    setFormStock(f.stock ?? f.usedInCount);
    setFormWeekdayPrice(f.weekdayPrice ?? 50000);
    setFormWeekendPrice(f.weekendPrice ?? 65000);
    setFormUnitLabel(f.unitLabel || 'paket');
    setFormWdTaxMode(f.weekdayTaxMode ?? taxSettings.weekdayTaxMode ?? 'Persen');
    setFormWdTaxVal(f.weekdayTaxValue ?? taxSettings.weekdayTaxValue ?? 0);
    setFormWeTaxMode(f.weekendTaxMode ?? taxSettings.weekendTaxMode ?? 'Persen');
    setFormWeTaxVal(f.weekendTaxValue ?? taxSettings.weekendTaxValue ?? 0);
    setFormTaxIncluded(f.taxIncluded ?? taxSettings.taxIncluded);
    setFormDesc(f.description || '');
    setModalOpen(true);
  };

  const openEditEquipment = (eq: EquipmentItem) => {
    setEditId(eq.id);
    setFormKind(eq.type.toLowerCase().includes('tenda') ? 'Tenda' : 'Alat sewa');
    setFormName(eq.name);
    setFormCategory(eq.type || facilityCategories[0] || 'Alat sewa');
    setFormIsRentable(true);
    setFormStock(eq.stock);
    setFormWeekdayPrice(eq.weekdayPrice ?? 0);
    setFormWeekendPrice(
      eq.weekendPrice ??
        (eq.weekdayPrice ? Math.round(eq.weekdayPrice * 1.2) : 0)
    );
    setFormUnitLabel(eq.unitLabel || 'malam');
    setFormWdTaxMode(eq.weekdayTaxMode ?? taxSettings.weekdayTaxMode ?? 'Persen');
    setFormWdTaxVal(eq.weekdayTaxValue ?? eq.taxPct ?? taxSettings.weekdayTaxValue ?? 0);
    setFormWeTaxMode(eq.weekendTaxMode ?? taxSettings.weekendTaxMode ?? 'Persen');
    setFormWeTaxVal(eq.weekendTaxValue ?? eq.taxPct ?? taxSettings.weekendTaxValue ?? 0);
    setFormTaxIncluded(eq.taxIncluded ?? taxSettings.taxIncluded);
    setFormDesc(eq.description || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const isRent = formKind !== 'Fasilitas kavling' || formIsRentable;
    onSaveFacilityOrEquipment({
      editId,
      kind: formKind,
      name: formName.trim(),
      category: formCategory,
      isRentable: isRent,
      stock: formStock,
      weekdayPrice: isRent ? formWeekdayPrice : 0,
      weekendPrice: isRent ? formWeekendPrice : 0,
      unitLabel: formUnitLabel,
      weekdayTaxMode: formWdTaxMode,
      weekdayTaxValue: formWdTaxVal,
      weekendTaxMode: formWeTaxMode,
      weekendTaxValue: formWeTaxVal,
      taxIncluded: formTaxIncluded,
      description: formDesc.trim() || undefined,
    });
    setModalOpen(false);
    setFormName('');
    setEditId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / {masterGroup} / {fasTitle}
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            {fasTitle} &amp; Tarif Alat Sewa
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Atur kategori jenis multi-wisata, fasilitas {kavLabel.toLowerCase()} (gratis atau sewa opsional), alat sewa, harga weekday/weekend, dan pajak.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] h-9"
          >
            <span>Kelola kategori jenis</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9"
          >
            <Plus className="w-4 h-4" strokeWidth={1.8} />
            <span>Tambah {fasTitle.toLowerCase()}</span>
          </button>
        </div>
      </div>

      {/* Toolbar Tab Segmented + Cari + Kategori Jenis */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] self-start">
            <button
              type="button"
              onClick={() => setTab('kavling')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'kavling'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#344B73] hover:text-[#0B1F4B]'
              }`}
            >
              {fasTitle} Area &amp; Paket
            </button>
            <button
              type="button"
              onClick={() => setTab('alat')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'alat'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#344B73] hover:text-[#0B1F4B]'
              }`}
            >
              Tenda &amp; Alat Sewa
            </button>
            <button
              type="button"
              onClick={() => setTab('tax')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'tax'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#344B73] hover:text-[#0B1F4B]'
              }`}
            >
              Pajak {fasTitle.toLowerCase()}
            </button>
          </div>

          {tab !== 'tax' && (
            <div className="relative sm:w-64">
              <Search className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.8} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama..."
                className="h-10 w-full rounded-lg border border-[#DCE7F5] pl-9 pr-3 text-sm"
              />
            </div>
          )}
        </div>

        {/* Tombol Kategori Jenis */}
        {tab !== 'tax' && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#EEF4FC]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#647DA6] mr-1">
              Kategori jenis:
            </span>
            {['Semua', ...facilityCategories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F4F8FD] text-[#344B73] border border-[#DCE7F5] hover:border-[#93B8F3]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </section>

      {tab === 'tax' ? (
        <TaxPanelCard
          title={`Pajak ${fasTitle} & Alat Sewa`}
          subtitle="Atur pajak weekday & weekend (% atau nominal Rp) untuk fasilitas berbayar dan alat sewa."
          taxSettings={taxSettings}
          onSaveTax={onSaveTaxSettings}
          onApplyAllLabel="Terapkan ke semua fasilitas & alat"
          onApplyAll={onApplyTaxToAllEquipment}
        />
      ) : (
        <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            {tab === 'kavling' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EEF4FC] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    <th className="py-3 px-5">{fasTitle}</th>
                    <th className="py-3 px-4">Kategori jenis</th>
                    <th className="py-3 px-4">Harga sewa (WD / WE)</th>
                    <th className="py-3 px-4">Pajak</th>
                    <th className="py-3 px-4">Dipakai di</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
                  {filteredFacilities.map((f) => {
                    const isPaid = f.isRentable && (f.weekdayPrice ?? 0) > 0;
                    const unit = f.unitLabel || 'paket';
                    return (
                      <tr key={f.id} className="hover:bg-[#F8FBFF]">
                        <td className="py-3 px-5">
                          <div className="font-semibold text-[#0B1F4B]">{f.name}</div>
                          {f.description && (
                            <div className="text-[11px] text-[#647DA6] truncate max-w-[220px]">
                              {f.description}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                            {f.category || 'Umum'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-xs">
                          {isPaid ? (
                            <div>
                              <span className="font-semibold text-[#0B1F4B]">
                                {formatRupiahNoSpace(f.weekdayPrice || 0)}
                              </span>{' '}
                              <span className="text-[#647DA6]">/</span>{' '}
                              <span className="font-semibold text-[#1D4ED8]">
                                {formatRupiahNoSpace(f.weekendPrice ?? f.weekdayPrice ?? 0)}
                              </span>
                              <span className="text-[#647DA6]"> /{unit}</span>
                            </div>
                          ) : (
                            <span className="text-[#647DA6]">Gratis / Termasuk</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-xs text-[#344B73]">
                          {isPaid
                            ? formatTaxBadge(
                                f.weekdayTaxMode ?? taxSettings.weekdayTaxMode,
                                f.weekdayTaxValue ?? taxSettings.weekdayTaxValue,
                                f.weekendTaxMode ?? taxSettings.weekendTaxMode,
                                f.weekendTaxValue ?? taxSettings.weekendTaxValue,
                                f.taxIncluded ?? taxSettings.taxIncluded
                              )
                            : '—'}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-[#344B73]">
                          {f.usedInCount} {kavLabel.toLowerCase()}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              f.status === 'Aktif'
                                ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                                : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                            }`}
                          >
                            {f.status}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditFacility(f)}
                              title="Ubah kategori, harga & pajak"
                              className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] inline-flex items-center justify-center"
                            >
                              <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleFacilityStatus(f.id)}
                              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                            >
                              {f.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EEF4FC] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    <th className="py-3 px-5">Nama</th>
                    <th className="py-3 px-4">Kategori jenis</th>
                    <th className="py-3 px-4 text-right">Stok</th>
                    <th className="py-3 px-4 text-right">Weekday</th>
                    <th className="py-3 px-4 text-right">Weekend</th>
                    <th className="py-3 px-4">Pajak</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
                  {filteredEquipment.map((eq) => {
                    const wd = eq.weekdayPrice ?? 0;
                    const we = eq.weekendPrice ?? (wd ? Math.round(wd * 1.2) : 0);
                    const unit = eq.unitLabel || 'malam';
                    return (
                      <tr key={eq.id} className="hover:bg-[#F8FBFF]">
                        <td className="py-3 px-5">
                          <div className="font-semibold text-[#0B1F4B]">{eq.name}</div>
                          <div className="text-[11px] text-[#647DA6]">{eq.type}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]">
                            {eq.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#0B1F4B]">
                          {eq.stock}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular text-[#0B1F4B]">
                          {wd > 0 ? `${formatRupiahNoSpace(wd)}/${unit}` : 'Termasuk paket'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#1D4ED8]">
                          {we > 0 ? `${formatRupiahNoSpace(we)}/${unit}` : 'Termasuk paket'}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-xs text-[#344B73]">
                          {formatTaxBadge(
                            eq.weekdayTaxMode ?? taxSettings.weekdayTaxMode,
                            eq.weekdayTaxValue ?? eq.taxPct ?? taxSettings.weekdayTaxValue,
                            eq.weekendTaxMode ?? taxSettings.weekendTaxMode,
                            eq.weekendTaxValue ?? eq.taxPct ?? taxSettings.weekendTaxValue,
                            eq.taxIncluded ?? taxSettings.taxIncluded
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              eq.status === 'Aktif'
                                ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                                : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                            }`}
                          >
                            {eq.status}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditEquipment(eq)}
                              title="Ubah tarif & pajak"
                              className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8] inline-flex items-center justify-center"
                            >
                              <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleEquipmentStatus(eq.id)}
                              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                            >
                              {eq.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          <div className="px-5 py-3 bg-[#F4F8FD] border-t border-[#EEF4FC] text-xs text-[#647DA6]">
            Fasilitas bisa diset gratis atau disewakan dengan harga weekday/weekend, dicantumkan pada Paket, serta dikelompokkan per kategori jenis wisata.
          </div>
        </section>
      )}

      {/* Modal Tambah/Edit Fasilitas atau Alat */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-lg shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                {editId ? `Ubah ${fasTitle.toLowerCase()} & tarif` : `Tambah ${fasTitle.toLowerCase()}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[82vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Tipe entri
                  </label>
                  <select
                    value={formKind}
                    disabled={Boolean(editId)}
                    onChange={(e) => {
                      const nextK = e.target.value as 'Fasilitas kavling' | 'Tenda' | 'Alat sewa';
                      setFormKind(nextK);
                      if (nextK !== 'Fasilitas kavling') setFormIsRentable(true);
                    }}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm"
                  >
                    <option value="Fasilitas kavling">{fasTitle} Area / Paket</option>
                    <option value="Tenda">Tenda</option>
                    <option value="Alat sewa">Alat sewa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Kategori jenis
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm"
                  >
                    {facilityCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                  Nama
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Kayu Bakar / Kolam Air Hangat"
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm"
                />
              </div>

              {formKind === 'Fasilitas kavling' && (
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FBFF] border border-[#DCE7F5] text-xs font-semibold text-[#0B1F4B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsRentable}
                    onChange={(e) => setFormIsRentable(e.target.checked)}
                  />
                  <span>Fasilitas ini bisa disewakan / berbayar (opsional untuk tamu)</span>
                </label>
              )}

              {(formKind !== 'Fasilitas kavling' || formIsRentable) && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                        {formKind === 'Fasilitas kavling' ? 'Dipakai / Kuota unit' : 'Stok'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={formStock}
                        onChange={(e) => setFormStock(Number(e.target.value) || 0)}
                        className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                        Satuan tarif
                      </label>
                      <select
                        value={formUnitLabel}
                        onChange={(e) =>
                          setFormUnitLabel(e.target.value as 'malam' | 'paket' | 'orang')
                        }
                        className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm"
                      >
                        <option value="malam">Per malam</option>
                        <option value="paket">Per paket</option>
                        <option value="orang">Per orang</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                        Weekday (Rp)
                      </label>
                      <input
                        type="number"
                        step={5000}
                        value={formWeekdayPrice}
                        onChange={(e) =>
                          setFormWeekdayPrice(Math.max(0, Number(e.target.value) || 0))
                        }
                        className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] mb-1">
                        Weekend (Rp)
                      </label>
                      <input
                        type="number"
                        step={5000}
                        value={formWeekendPrice}
                        onChange={(e) =>
                          setFormWeekendPrice(Math.max(0, Number(e.target.value) || 0))
                        }
                        className="h-10 w-full rounded-lg border border-[#C7DDFC] bg-[#F8FBFF] px-3 text-sm font-mono-tabular"
                      />
                    </div>
                  </div>
                  <WeekdayWeekendTaxFields
                    wdMode={formWdTaxMode}
                    wdVal={formWdTaxVal}
                    weMode={formWeTaxMode}
                    weVal={formWeTaxVal}
                    included={formTaxIncluded}
                    onChange={(next) => {
                      setFormWdTaxMode(next.wdMode);
                      setFormWdTaxVal(next.wdVal);
                      setFormWeTaxMode(next.weMode);
                      setFormWeTaxVal(next.weVal);
                      setFormTaxIncluded(next.included);
                    }}
                  />
                </>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                  Keterangan singkat (opsional)
                </label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Info tambahan untuk admin & tamu..."
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#DCE7F5] text-[#344B73]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Kelola Kategori Jenis Multi-Wisata */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-lg shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Kelola Kategori Jenis ({fasTitle})
              </h2>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Template kategori jenis wisata
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(TOURISM_CATEGORY_PRESETS).map(([presetName, list]) => (
                    <button
                      key={presetName}
                      type="button"
                      onClick={() => setCatDraft([...list])}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE]"
                    >
                      {presetName}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {catDraft.map((cat, idx) => (
                  <div key={`${cat}-${idx}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={cat}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCatDraft((prev) => prev.map((c, i) => (i === idx ? val : c)));
                      }}
                      className="h-9 flex-1 rounded-lg border border-[#DCE7F5] px-3 text-xs font-medium text-[#0B1F4B]"
                    />
                    <button
                      type="button"
                      disabled={catDraft.length <= 1}
                      onClick={() =>
                        setCatDraft((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="w-9 h-9 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center disabled:opacity-40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCatInput}
                  onChange={(e) => setNewCatInput(e.target.value)}
                  placeholder="Tambah kategori jenis baru..."
                  className="h-9 flex-1 rounded-lg border border-[#DCE7F5] px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const v = newCatInput.trim();
                    if (!v || catDraft.includes(v)) return;
                    setCatDraft((prev) => [...prev, v]);
                    setNewCatInput('');
                  }}
                  className="px-3 h-9 rounded-lg text-xs font-semibold border border-[#DCE7F5] text-[#1D4ED8]"
                >
                  Tambah
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#EEF4FC]">
                <button
                  type="button"
                  onClick={() => setCatModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#DCE7F5] text-[#344B73]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cleaned = catDraft.map((c) => c.trim()).filter(Boolean);
                    if (cleaned.length > 0) {
                      onSaveFacilityCategories(cleaned);
                      if (selectedCategory !== 'Semua' && !cleaned.includes(selectedCategory)) {
                        setSelectedCategory('Semua');
                      }
                    }
                    setCatModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white"
                >
                  Simpan kategori
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 6 — VOUCHER
========================================================= */
interface VoucherViewProps {
  vouchers: VoucherItem[];
  navLabels?: NavigationLabelsSettings;
  onSaveVoucher: (v: VoucherItem) => void;
  onToggleVoucherStatus: (id: string) => void;
}

export const VoucherView: React.FC<VoucherViewProps> = ({
  vouchers,
  navLabels,
  onSaveVoucher,
  onToggleVoucherStatus,
}) => {
  const [statusTab, setStatusTab] = React.useState<'Semua' | VoucherStatus>('Semua');
  const [search, setSearch] = React.useState('');
  const [drawerId, setDrawerId] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  const [code, setCode] = React.useState('');
  const [name, setName] = React.useState('');
  const [type, setType] = React.useState<'Persen' | 'Nominal'>('Persen');
  const [valText, setValText] = React.useState('10%');
  const [maxDisc, setMaxDisc] = React.useState('Rp100.000');
  const [minTrx, setMinTrx] = React.useState('Rp500.000');
  const [quota, setQuota] = React.useState('25');
  const [validUntil, setValidUntil] = React.useState('30 Jun 2026');
  const [stackable, setStackable] = React.useState(false);

  const selected = drawerId ? vouchers.find((v) => v.id === drawerId) || null : null;

  const activeCount = vouchers.filter((v) => v.status === 'Aktif').length;
  const scheduledCount = vouchers.filter((v) => v.status === 'Dijadwalkan').length;
  const expiredCount = vouchers.filter((v) => v.status === 'Kedaluwarsa').length;

  const filtered = vouchers.filter((v) => {
    if (statusTab !== 'Semua' && v.status !== statusTab) return false;
    const q = search.trim().toLowerCase();
    if (q && !`${v.code} ${v.name}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    const valueLabel =
      type === 'Persen' && maxDisc.trim()
        ? `${valText.trim()} (maks ${maxDisc.trim()})`
        : valText.trim();
    onSaveVoucher({
      id: `v-${Date.now()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      type,
      valueLabel,
      minTransactionLabel: minTrx.trim() || '—',
      quotaLabel: quota.trim() || '—',
      validUntil: validUntil.trim() || '30 Jun 2026',
      status: 'Aktif',
      stackable,
      recentUsages: [],
    });
    setModalOpen(false);
    setCode('');
    setName('');
  };

  const statusBadgeClass = (s: VoucherStatus) =>
    s === 'Aktif'
      ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
      : s === 'Dijadwalkan'
      ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#C7DDFC]'
      : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]';

  const masterGroup = navLabels?.groups.masterCamp || 'Master Camp';
  const voucherTitle = navLabels?.titles.voucher || 'Voucher';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / {masterGroup} / {voucherTitle}
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            {voucherTitle}
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Kelola kode voucher dan promo booking.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          <span>Tambah voucher</span>
        </button>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Voucher aktif', val: `${activeCount}` },
          { label: 'Terpakai', val: '16' },
          { label: 'Dijadwalkan', val: `${scheduledCount}` },
          { label: 'Kedaluwarsa', val: `${expiredCount}` },
        ].map((c) => (
          <div
            key={c.label}
            className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
              {c.label}
            </div>
            <div className="text-xl font-bold text-[#0B1F4B] font-mono-tabular mt-1.5">
              {c.val}
            </div>
          </div>
        ))}
      </section>

      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5]">
          {(
            [
              { id: 'Semua', label: 'Semua', count: vouchers.length },
              { id: 'Aktif', label: 'Aktif', count: activeCount },
              { id: 'Dijadwalkan', label: 'Dijadwalkan', count: scheduledCount },
              { id: 'Kedaluwarsa', label: 'Kedaluwarsa', count: expiredCount },
            ] as { id: 'Semua' | VoucherStatus; label: string; count: number }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStatusTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                statusTab === t.id
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-[#344B73] hover:text-[#0B1F4B]'
              }`}
            >
              <span>{t.label}</span>
              <span className="font-mono-tabular text-[11px] opacity-80">
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.8} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode voucher..."
            className="h-10 w-full rounded-lg border border-[#DCE7F5] pl-9 pr-3 text-sm"
          />
        </div>
      </section>

      <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EEF4FC] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                <th className="py-3 px-5">Kode</th>
                <th className="py-3 px-4">Nama</th>
                <th className="py-3 px-4">Tipe</th>
                <th className="py-3 px-4">Nilai</th>
                <th className="py-3 px-4">Min. transaksi</th>
                <th className="py-3 px-4">Kuota</th>
                <th className="py-3 px-4">Berlaku s/d</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {filtered.map((v) => (
                <tr
                  key={v.id}
                  onClick={() => setDrawerId(v.id)}
                  className="hover:bg-[#F8FBFF] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-5 font-mono-tabular font-bold text-[#1D4ED8] whitespace-nowrap">
                    {v.code}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#0B1F4B] whitespace-nowrap">
                    {v.name}
                  </td>
                  <td className="py-3 px-4 text-[#344B73]">{v.type}</td>
                  <td className="py-3 px-4 font-mono-tabular text-[#0B1F4B] whitespace-nowrap">
                    {v.valueLabel}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-[#344B73] whitespace-nowrap">
                    {v.minTransactionLabel}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-[#344B73] whitespace-nowrap">
                    {v.quotaLabel}
                  </td>
                  <td className="py-3 px-4 text-[#344B73] whitespace-nowrap">
                    {v.validUntil}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                        v.status
                      )}`}
                    >
                      {v.status}
                    </span>
                  </td>
                  <td
                    className="py-3 px-5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleVoucherStatus(v.id)}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                    >
                      {v.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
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
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-[#1D4ED8] text-white font-mono-tabular text-xs font-bold">
                  {selected.code}
                </span>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                    selected.status
                  )}`}
                >
                  {selected.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerId(null)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="bg-[#F4F8FD] border border-[#E0E9F6] rounded-2xl p-4 space-y-2 text-xs">
                <div className="text-sm font-bold text-[#0B1F4B]">{selected.name}</div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Potongan</span>
                  <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                    {selected.valueLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Min. transaksi</span>
                  <span className="font-mono-tabular text-[#0B1F4B]">
                    {selected.minTransactionLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#647DA6]">Berlaku s/d</span>
                  <span className="text-[#0B1F4B]">{selected.validUntil}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
                  3 pemakaian terakhir
                </div>
                {selected.recentUsages.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[#E0E9F6] text-xs text-[#647DA6]">
                    Belum ada pemakaian untuk voucher ini.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selected.recentUsages.map((u) => (
                      <div
                        key={u.id}
                        className="p-3 rounded-xl border border-[#E0E9F6] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-mono-tabular font-bold text-[#1D4ED8]">
                            {u.bookingCode}
                          </div>
                          <div className="text-[#344B73]">
                            {u.guestName} · {u.date}
                          </div>
                        </div>
                        <div className="font-mono-tabular font-bold text-[#047857]">
                          -{formatRupiahNoSpace(u.discountAmount)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md shadow-[0_6px_20px_rgba(12,34,88,0.14)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">Tambah voucher</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Kode voucher
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="PROMO10"
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm font-mono-tabular uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Tipe
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as 'Persen' | 'Nominal')}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm"
                  >
                    <option value="Persen">Persen</option>
                    <option value="Nominal">Nominal</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                  Nama promo
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Diskon Akhir Pekan"
                  className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Nilai
                  </label>
                  <input
                    type="text"
                    value={valText}
                    onChange={(e) => setValText(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Maksimum diskon
                  </label>
                  <input
                    type="text"
                    value={maxDisc}
                    onChange={(e) => setMaxDisc(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-3 text-sm font-mono-tabular"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Min. transaksi
                  </label>
                  <input
                    type="text"
                    value={minTrx}
                    onChange={(e) => setMinTrx(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-2.5 text-xs font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Kuota
                  </label>
                  <input
                    type="text"
                    value={quota}
                    onChange={(e) => setQuota(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-2.5 text-xs font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1">
                    Berlaku s/d
                  </label>
                  <input
                    type="text"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[#DCE7F5] px-2.5 text-xs"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#344B73] cursor-pointer">
                <input
                  type="checkbox"
                  checked={stackable}
                  onChange={(e) => setStackable(e.target.checked)}
                />
                <span>Boleh digabung dengan promo lain</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#DCE7F5] text-[#344B73]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
