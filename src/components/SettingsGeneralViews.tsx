import React from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  Mail,
  MessageSquare,
  Plus,
  QrCode,
  Send,
  ShieldAlert,
  Sparkles,
  Tags,
  TreePine,
  Upload,
  X,
} from 'lucide-react';
import { INITIAL_NAVIGATION_LABELS } from '../data/campMasterAndSettings';
import { formatRupiahNoSpace } from '../data/reservations';
import {
  AppearanceSettingsState,
  MessageTemplateItem,
  NavigationLabelsSettings,
  NotificationSettingsState,
  PaymentSettingsState,
  ReservationSettingsState,
  StoreSettingsState,
} from '../types/reservation';
import { QrSvgGraphic } from './ReservationModals';

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label?: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onChange}
    className="inline-flex items-center gap-2 focus:outline-none"
  >
    <span
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-[#1D4ED8]' : 'bg-[#CBD5E1]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform mt-0.5 ${
          checked ? 'translate-x-4.5 ml-0.5' : 'translate-x-0.5'
        }`}
      />
    </span>
    {label && <span className="text-xs font-semibold text-[#0B1F4B]">{label}</span>}
  </button>
);

const FieldLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
    {children}
  </label>
);

const inputClass =
  'h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none';

/* =========================================================
   PROMPT 7 — PENGATURAN TOKO
========================================================= */
interface PengaturanTokoViewProps {
  settings: StoreSettingsState;
  onSave: (next: StoreSettingsState) => void;
  onToast: (msg: string) => void;
}

export const PengaturanTokoView: React.FC<PengaturanTokoViewProps> = ({
  settings,
  onSave,
  onToast,
}) => {
  const [draft, setDraft] = React.useState<StoreSettingsState>(settings);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(settings);

  const handleSave = () => {
    if (!draft.email.includes('@') || !draft.email.includes('.')) {
      setErrorMsg('Format email outlet belum valid.');
      return;
    }
    const digitCount = draft.phone.replace(/\D/g, '').length;
    if (digitCount < 6) {
      setErrorMsg('Nomor telepon minimal 6 digit.');
      return;
    }
    setErrorMsg(null);
    onSave(draft);
    onToast('Pengaturan toko disimpan.');
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Pengaturan Toko
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Pengaturan Toko
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Profil usaha, alamat, dan kontak yang tampil di halaman publik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]">
            Outlet Cikole
          </span>
          {isDirty && (
            <span className="inline-flex items-center rounded-md px-2.5 py-1.5 text-[11px] font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
              Belum disimpan
            </span>
          )}
          <button
            type="button"
            disabled={!isDirty}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-50 disabled:cursor-not-allowed transition-colors h-9"
          >
            Simpan perubahan
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C]">
          {errorMsg}
        </div>
      )}

      {/* Kartu Profil Toko */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <h2 className="text-base font-bold text-[#0B1F4B]">Profil toko</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>Nama outlet</FieldLabel>
            <input
              type="text"
              value={draft.outletName}
              onChange={(e) => setDraft({ ...draft, outletName: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel>Kode outlet</FieldLabel>
            <input
              type="text"
              value={draft.outletCode}
              onChange={(e) => setDraft({ ...draft, outletCode: e.target.value })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Alamat</FieldLabel>
            <input
              type="text"
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel>Kota</FieldLabel>
            <input
              type="text"
              value={draft.city}
              onChange={(e) => setDraft({ ...draft, city: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel>Provinsi</FieldLabel>
            <input
              type="text"
              value={draft.province}
              onChange={(e) => setDraft({ ...draft, province: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel>Telepon</FieldLabel>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div>
            <FieldLabel>Email</FieldLabel>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel>Jam operasional</FieldLabel>
            <input
              type="text"
              value={draft.openHours}
              onChange={(e) => setDraft({ ...draft, openHours: e.target.value })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div>
            <FieldLabel>Zona waktu</FieldLabel>
            <select
              value={draft.timezone}
              onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}
              className={inputClass}
            >
              <option value="Asia/Jakarta (WIB)">Asia/Jakarta (WIB)</option>
              <option value="Asia/Makassar (WITA)">Asia/Makassar (WITA)</option>
              <option value="Asia/Jayapura (WIT)">Asia/Jayapura (WIT)</option>
            </select>
          </div>
          <div>
            <FieldLabel>Mata uang</FieldLabel>
            <select
              value={draft.currency}
              onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
              className={inputClass}
            >
              <option value="IDR — Rupiah">IDR — Rupiah</option>
            </select>
          </div>
        </div>
      </section>

      {/* Kartu Kontak & Sosial */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <h2 className="text-base font-bold text-[#0B1F4B]">Kontak &amp; sosial</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>WhatsApp admin</FieldLabel>
            <input
              type="text"
              value={draft.whatsappAdmin}
              onChange={(e) => setDraft({ ...draft, whatsappAdmin: e.target.value })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div>
            <FieldLabel>Instagram</FieldLabel>
            <input
              type="text"
              value={draft.instagram}
              onChange={(e) => setDraft({ ...draft, instagram: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Kartu Catatan Publik */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
        <h2 className="text-base font-bold text-[#0B1F4B]">Catatan publik</h2>
        <div>
          <FieldLabel>Catatan tampil di halaman booking</FieldLabel>
          <textarea
            rows={3}
            value={draft.publicNote}
            onChange={(e) => setDraft({ ...draft, publicNote: e.target.value })}
            className="w-full rounded-lg border border-[#DCE7F5] bg-white p-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </section>

      {/* Kartu Status Outlet */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#0B1F4B]">Status outlet</h2>
          <p className="text-xs text-[#647DA6] mt-0.5">
            Outlet aktif menerima reservasi baru dari halaman publik dan kasir front office.
          </p>
        </div>
        <ToggleSwitch
          checked={draft.active}
          onChange={() => setDraft({ ...draft, active: !draft.active })}
          label={draft.active ? 'Outlet aktif' : 'Nonaktif'}
        />
      </section>
    </div>
  );
};

/* =========================================================
   PROMPT 8 — PENGATURAN RESERVASI
========================================================= */
interface PengaturanReservasiViewProps {
  settings: ReservationSettingsState;
  onSave: (next: ReservationSettingsState) => void;
  onToast: (msg: string) => void;
}

export const PengaturanReservasiView: React.FC<PengaturanReservasiViewProps> = ({
  settings,
  onSave,
  onToast,
}) => {
  const [draft, setDraft] = React.useState<ReservationSettingsState>(settings);

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = () => {
    onSave(draft);
    onToast('Pengaturan reservasi disimpan.');
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Pengaturan Reservasi
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Pengaturan Reservasi
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Jam, kebijakan, dan aturan booking camp.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 self-start sm:self-auto"
        >
          Simpan perubahan
        </button>
      </div>

      {/* 1. Jam & durasi */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <h2 className="text-base font-bold text-[#0B1F4B]">Jam &amp; durasi</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel>Jam check-in</FieldLabel>
            <input
              type="time"
              value={draft.checkInTime}
              onChange={(e) => setDraft({ ...draft, checkInTime: e.target.value })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div>
            <FieldLabel>Jam check-out</FieldLabel>
            <input
              type="time"
              value={draft.checkOutTime}
              onChange={(e) => setDraft({ ...draft, checkOutTime: e.target.value })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div>
            <FieldLabel>Grace keterlambatan</FieldLabel>
            <input
              type="text"
              value={draft.lateGrace}
              onChange={(e) => setDraft({ ...draft, lateGrace: e.target.value })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div>
            <FieldLabel>Minimum stay (malam)</FieldLabel>
            <input
              type="number"
              min={1}
              value={draft.minStay}
              onChange={(e) => setDraft({ ...draft, minStay: Number(e.target.value) || 1 })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div>
            <FieldLabel>Minimum stay weekend (malam)</FieldLabel>
            <input
              type="number"
              min={1}
              value={draft.minStayWeekend}
              onChange={(e) =>
                setDraft({ ...draft, minStayWeekend: Number(e.target.value) || 1 })
              }
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
        </div>
      </section>

      {/* 2. Pembayaran booking */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <h2 className="text-base font-bold text-[#0B1F4B]">Pembayaran booking</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>Persentase DP (&gt; H-3)</FieldLabel>
            <div className="relative">
              <input
                type="number"
                min={10}
                max={100}
                value={draft.dpPercent}
                onChange={(e) =>
                  setDraft({ ...draft, dpPercent: Number(e.target.value) || 50 })
                }
                className={`${inputClass} font-mono-tabular pr-8`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono-tabular text-[#647DA6]">
                %
              </span>
            </div>
          </div>
          <div>
            <FieldLabel>Aturan full payment</FieldLabel>
            <input
              type="text"
              value={draft.fullPaymentWindow}
              onChange={(e) =>
                setDraft({ ...draft, fullPaymentWindow: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel>Batas bayar DP (upload bukti)</FieldLabel>
            <input
              type="text"
              value={draft.dpUploadLimit}
              onChange={(e) => setDraft({ ...draft, dpUploadLimit: e.target.value })}
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <div>
            <FieldLabel>Batas pelunasan</FieldLabel>
            <input
              type="text"
              value={draft.settlementDeadline}
              onChange={(e) =>
                setDraft({ ...draft, settlementDeadline: e.target.value })
              }
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
        </div>
      </section>

      {/* 3. Dokumen tamu */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <h2 className="text-base font-bold text-[#0B1F4B]">Dokumen tamu</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>Syarat KTP</FieldLabel>
            <select
              value={draft.ktpRequirement}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  ktpRequirement: e.target.value as 'Opsional' | 'Wajib',
                })
              }
              className={inputClass}
            >
              <option value="Opsional">Opsional</option>
              <option value="Wajib">Wajib</option>
            </select>
          </div>
          <div>
            <FieldLabel>Retensi data KTP (hari)</FieldLabel>
            <input
              type="number"
              min={7}
              value={draft.ktpRetentionDays}
              onChange={(e) =>
                setDraft({ ...draft, ktpRetentionDays: Number(e.target.value) || 90 })
              }
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
        </div>
      </section>

      {/* 4. Kebijakan refund */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <h2 className="text-base font-bold text-[#0B1F4B]">Kebijakan refund</h2>

        <div className="border border-[#E0E9F6] rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Kondisi
                </th>
                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-right">
                  Refund
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {[
                { cond: 'H-7 atau lebih', pct: '100%' },
                { cond: 'H-3 s/d H-6', pct: '50%' },
                { cond: 'Kurang dari H-3', pct: '0%' },
                { cond: 'No-show', pct: '0%' },
                { cond: 'Dibatalkan outlet / force majeure', pct: '100%' },
              ].map((row) => (
                <tr key={row.cond}>
                  <td className="px-4 py-2.5 text-[#0F1E3D] font-medium">{row.cond}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tabular font-bold text-[#0B1F4B]">
                    {row.pct}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <FieldLabel>Batas approval refund 2 (Rp)</FieldLabel>
            <input
              type="number"
              step={100000}
              value={draft.secondApprovalThreshold}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  secondApprovalThreshold: Number(e.target.value) || 0,
                })
              }
              className={`${inputClass} font-mono-tabular`}
            />
            <p className="text-[11px] text-[#647DA6] mt-1 font-mono-tabular">
              Saat ini: {formatRupiahNoSpace(draft.secondApprovalThreshold)}
            </p>
          </div>
          <div>
            <FieldLabel>SLA refund (hari kerja)</FieldLabel>
            <input
              type="number"
              min={1}
              value={draft.refundSlaDays}
              onChange={(e) =>
                setDraft({ ...draft, refundSlaDays: Number(e.target.value) || 7 })
              }
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

/* =========================================================
   PROMPT 9 — PENGATURAN PEMBAYARAN
========================================================= */
interface PengaturanPembayaranViewProps {
  settings: PaymentSettingsState;
  onSave: (next: PaymentSettingsState) => void;
  onToast: (msg: string) => void;
}

export const PengaturanPembayaranView: React.FC<PengaturanPembayaranViewProps> = ({
  settings,
  onSave,
  onToast,
}) => {
  const [draft, setDraft] = React.useState<PaymentSettingsState>(settings);
  const [qrVersion, setQrVersion] = React.useState(1);

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Pengaturan Pembayaran
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Pengaturan Pembayaran
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Mode pembayaran, QRIS, dan aturan bukti bayar.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onSave(draft);
            onToast('Pengaturan pembayaran disimpan.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 self-start sm:self-auto"
        >
          Simpan perubahan
        </button>
      </div>

      {/* Mode pembayaran */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3.5">
        <h2 className="text-base font-bold text-[#0B1F4B]">Mode pembayaran</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => {
              setDraft({ ...draft, mode: 'qr_proof' });
              onToast('Mode pembayaran qr_proof aktif.');
            }}
            className={`text-left p-4 rounded-2xl transition-colors ${
              draft.mode === 'qr_proof'
                ? 'bg-[#F8FBFF] border-[1.5px] border-[#1D4ED8]'
                : 'bg-white border border-[#E0E9F6]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border border-[#1D4ED8] bg-[#1D4ED8] flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                </span>
                <span className="font-mono-tabular text-sm font-bold text-[#0B1F4B]">
                  qr_proof
                </span>
              </div>
              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                Aktif
              </span>
            </div>
            <p className="text-xs text-[#344B73] mt-2">
              Tamu unggah bukti, finance verifikasi.
            </p>
          </button>

          <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE7F5] opacity-75 cursor-not-allowed">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border border-[#B9D0F2] bg-white" />
                <span className="font-mono-tabular text-sm font-bold text-[#475569]">
                  qr_dynamic
                </span>
              </div>
              <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]">
                Segera
              </span>
            </div>
            <p className="text-xs text-[#647DA6] mt-2">
              QRIS dinamis otomatis dengan webhook settlement bank.
            </p>
          </div>
        </div>
      </section>

      {/* QRIS Statis */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <h2 className="text-base font-bold text-[#0B1F4B]">QRIS statis</h2>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_210px] gap-5 items-start">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Nama merchant</FieldLabel>
              <input
                type="text"
                value={draft.merchantName}
                onChange={(e) => setDraft({ ...draft, merchantName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>NMID</FieldLabel>
              <input
                type="text"
                value={draft.nmid}
                onChange={(e) => setDraft({ ...draft, nmid: e.target.value })}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div>
              <FieldLabel>Kode unik (digit)</FieldLabel>
              <input
                type="number"
                min={2}
                max={4}
                value={draft.uniqueCodeDigits}
                onChange={(e) =>
                  setDraft({ ...draft, uniqueCodeDigits: Number(e.target.value) || 3 })
                }
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div>
              <FieldLabel>Expiry upload bukti (jam)</FieldLabel>
              <input
                type="number"
                min={1}
                value={draft.proofExpiryHours}
                onChange={(e) =>
                  setDraft({ ...draft, proofExpiryHours: Number(e.target.value) || 24 })
                }
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div>
              <FieldLabel>Maks. ukuran bukti (MB)</FieldLabel>
              <input
                type="number"
                min={1}
                max={20}
                value={draft.maxProofSizeMb}
                onChange={(e) =>
                  setDraft({ ...draft, maxProofSizeMb: Number(e.target.value) || 5 })
                }
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE7F5] bg-[#F8FBFF] p-4 flex flex-col items-center text-center space-y-2.5">
            <div className="p-2 bg-white border border-[#DCE7F5] rounded-xl">
              <QrSvgGraphic code={`QRIS-${qrVersion}-${draft.merchantName}`} size={116} />
            </div>
            <div className="text-[11px] font-bold text-[#0B1F4B]">
              {draft.merchantName}
            </div>
            <button
              type="button"
              onClick={() => {
                setQrVersion((v) => v + 1);
                onToast('Gambar QRIS statis diperbarui.');
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
            >
              <Upload className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Unggah ulang QR</span>
            </button>
          </div>
        </div>
      </section>

      {/* Transfer manual */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0B1F4B]">Transfer manual</h2>
            <p className="text-xs text-[#647DA6] mt-0.5">
              Opsional jika tamu kesulitan membayar melalui QRIS.
            </p>
          </div>
          <ToggleSwitch
            checked={draft.manualTransferEnabled}
            onChange={() =>
              setDraft({
                ...draft,
                manualTransferEnabled: !draft.manualTransferEnabled,
              })
            }
            label={draft.manualTransferEnabled ? 'Aktif' : 'Nonaktif'}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel>Bank</FieldLabel>
            <input
              type="text"
              disabled={!draft.manualTransferEnabled}
              value={draft.bankName}
              onChange={(e) => setDraft({ ...draft, bankName: e.target.value })}
              className={`${inputClass} disabled:bg-[#F4F8FD] disabled:text-[#647DA6]`}
            />
          </div>
          <div>
            <FieldLabel>Nomor rekening</FieldLabel>
            <input
              type="text"
              disabled={!draft.manualTransferEnabled}
              value={draft.bankAccount}
              onChange={(e) => setDraft({ ...draft, bankAccount: e.target.value })}
              className={`${inputClass} font-mono-tabular disabled:bg-[#F4F8FD] disabled:text-[#647DA6]`}
            />
          </div>
          <div>
            <FieldLabel>Nama pemilik</FieldLabel>
            <input
              type="text"
              disabled={!draft.manualTransferEnabled}
              value={draft.bankOwner}
              onChange={(e) => setDraft({ ...draft, bankOwner: e.target.value })}
              className={`${inputClass} disabled:bg-[#F4F8FD] disabled:text-[#647DA6]`}
            />
          </div>
        </div>
      </section>

      <div className="rounded-xl bg-[#EFF6FF] border border-[#C7DDFC] px-4 py-3 text-xs text-[#1D4ED8] font-medium">
        Semua pembayaran diverifikasi manual oleh finance pada MVP. Setiap perubahan tercatat di payment ledger.
      </div>
    </div>
  );
};

/* =========================================================
   PROMPT 10 — PENGATURAN NOTIFIKASI
========================================================= */
interface PengaturanNotifikasiViewProps {
  settings: NotificationSettingsState;
  onSave: (next: NotificationSettingsState) => void;
  onOpenTemplates: () => void;
  onToast: (msg: string) => void;
}

export const PengaturanNotifikasiView: React.FC<PengaturanNotifikasiViewProps> = ({
  settings,
  onSave,
  onOpenTemplates,
  onToast,
}) => {
  const [draft, setDraft] = React.useState<NotificationSettingsState>(settings);

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const toggleRowField = (
    id: string,
    field: 'whatsapp' | 'email' | 'active'
  ) => {
    setDraft((prev) => ({
      ...prev,
      templates: prev.templates.map((t) =>
        t.id === id ? { ...t, [field]: !t[field] } : t
      ),
    }));
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Pengaturan Notifikasi
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Pengaturan Notifikasi
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Kanal WhatsApp dan email untuk pesan otomatis.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onSave(draft);
            onToast('Pengaturan notifikasi disimpan.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 self-start sm:self-auto"
        >
          Simpan perubahan
        </button>
      </div>

      {/* WhatsApp GOWA */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-[#0B1F4B]">WhatsApp GOWA</h2>
            <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
              {draft.gowaStatus}
            </span>
          </div>
          <div className="text-xs text-[#344B73]">
            Perangkat: <strong>{draft.gowaDevice}</strong> · Nomor:{' '}
            <span className="font-mono-tabular font-semibold text-[#0B1F4B]">
              {draft.gowaPhone}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToast(`Pesan uji dikirim ke ${draft.gowaPhone}.`)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] self-start sm:self-auto"
        >
          <Send className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Uji kirim</span>
        </button>
      </section>

      {/* Email & Pengingat H-1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0B1F4B]">Email</h2>
            <ToggleSwitch
              checked={draft.emailActive}
              onChange={() =>
                setDraft({ ...draft, emailActive: !draft.emailActive })
              }
              label={draft.emailActive ? 'Aktif' : 'Nonaktif'}
            />
          </div>
          <div>
            <FieldLabel>Alamat pengirim</FieldLabel>
            <input
              type="email"
              value={draft.senderEmail}
              onChange={(e) => setDraft({ ...draft, senderEmail: e.target.value })}
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={() => onToast(`Email uji dikirim dari ${draft.senderEmail}.`)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
          >
            <Mail className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Uji kirim</span>
          </button>
        </section>

        <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0B1F4B]">Pengingat H-1</h2>
            <ToggleSwitch
              checked={draft.reminderActive}
              onChange={() =>
                setDraft({ ...draft, reminderActive: !draft.reminderActive })
              }
              label={draft.reminderActive ? 'Aktif' : 'Nonaktif'}
            />
          </div>
          <div>
            <FieldLabel>Jam kirim pengingat</FieldLabel>
            <input
              type="time"
              value={draft.reminderTime}
              onChange={(e) =>
                setDraft({ ...draft, reminderTime: e.target.value })
              }
              className={`${inputClass} font-mono-tabular`}
            />
          </div>
          <p className="text-xs text-[#647DA6]">
            Dikirim otomatis ke tamu yang terjadwal check-in keesokan hari.
          </p>
        </section>
      </div>

      {/* Tabel Template Notifikasi */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EEF4FC] flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0B1F4B]">
            Template notifikasi
          </h2>
          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            <span>Edit isi pesan</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Template Pesan Toko</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Template
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-center">
                  WhatsApp
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] text-center">
                  Email
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4FC] text-[13px]">
              {draft.templates.map((row) => (
                <tr key={row.id} className="hover:bg-[#F8FBFF]">
                  <td className="px-5 py-3 font-semibold text-[#0B1F4B]">
                    {row.name}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => toggleRowField(row.id, 'whatsapp')}
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-md border ${
                        row.whatsapp
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                          : 'bg-[#F4F8FD] border-[#DCE7F5] text-[#647DA6]'
                      }`}
                    >
                      {row.whatsapp ? (
                        <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                      ) : (
                        '—'
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => toggleRowField(row.id, 'email')}
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-md border ${
                        row.email
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                          : 'bg-[#F4F8FD] border-[#DCE7F5] text-[#647DA6]'
                      }`}
                    >
                      {row.email ? (
                        <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                      ) : (
                        '—'
                      )}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleRowField(row.id, 'active')}
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        row.active
                          ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                          : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                      }`}
                    >
                      {row.active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

/* =========================================================
   PROMPT 11 — TEMPLATE PESAN TOKO
========================================================= */
interface TemplatePesanViewProps {
  templates: MessageTemplateItem[];
  onSaveTemplate: (item: MessageTemplateItem, isNew: boolean) => void;
  onToast: (msg: string) => void;
}

const TEMPLATE_VARIABLES = [
  '{{nama_tamu}}',
  '{{kode_booking}}',
  '{{kavling}}',
  '{{checkin}}',
  '{{checkout}}',
  '{{total}}',
  '{{sisa_pelunasan}}',
  '{{link_e_tiket}}',
];

export const TemplatePesanView: React.FC<TemplatePesanViewProps> = ({
  templates,
  onSaveTemplate,
  onToast,
}) => {
  const [selectedId, setSelectedId] = React.useState(templates[0]?.id || '');
  const activeItem =
    templates.find((t) => t.id === selectedId) || templates[0] || null;
  const [draft, setDraft] = React.useState<MessageTemplateItem | null>(activeItem);
  const [addOpen, setAddOpen] = React.useState(false);
  const [newName, setNewName] = React.useState('');
  const [newCode, setNewCode] = React.useState('');

  React.useEffect(() => {
    if (activeItem) setDraft(activeItem);
  }, [selectedId, templates]);

  const insertVariable = (token: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      body: `${draft.body}${draft.body.endsWith(' ') ? '' : ' '}${token}`,
    });
  };

  const renderPreviewText = (raw: string) =>
    raw
      .replaceAll('{{nama_tamu}}', 'Alya Rahmawati')
      .replaceAll('{{kode_booking}}', 'LP-2406-031')
      .replaceAll('{{kavling}}', 'Pinus 01')
      .replaceAll('{{checkin}}', '24 Jun')
      .replaceAll('{{checkout}}', '26 Jun 2026')
      .replaceAll('{{total}}', 'Rp1.350.123')
      .replaceAll('{{sisa_pelunasan}}', 'Rp675.000')
      .replaceAll('{{link_e_tiket}}', 'voss.id/t/LP-2406-031');

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCode.trim()) return;
    const item: MessageTemplateItem = {
      id: `mt-${Date.now()}`,
      name: newName.trim(),
      code: newCode.trim().toLowerCase().replace(/\s+/g, '_'),
      active: true,
      whatsapp: true,
      email: true,
      emailSubject: `${newName.trim()} — {{kode_booking}}`,
      body: 'Halo {{nama_tamu}}, informasi terbaru untuk reservasi {{kode_booking}} di {{kavling}}.',
    };
    onSaveTemplate(item, true);
    setSelectedId(item.id);
    setNewName('');
    setNewCode('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Template Pesan Toko
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Template Pesan Toko
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Isi pesan WhatsApp dan email yang dikirim otomatis.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" strokeWidth={1.8} />
          <span>Tambah template</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5 items-start">
        {/* Kiri: Daftar template */}
        <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-3 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-1.5">
          {templates.map((t) => {
            const active = t.id === draft?.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left p-3 rounded-xl transition-colors ${
                  active
                    ? 'bg-[#EFF6FF] border border-[#C7DDFC]'
                    : 'hover:bg-[#F8FBFF] border border-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      active ? 'text-[#1D4ED8]' : 'text-[#0B1F4B]'
                    }`}
                  >
                    {t.name}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      t.active
                        ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                        : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                    }`}
                  >
                    {t.active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <div className="font-mono-tabular text-[11px] text-[#647DA6] mt-1">
                  {t.code}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Kanan: Editor */}
        {draft && (
          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Nama template</FieldLabel>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Kode template</FieldLabel>
                <input
                  type="text"
                  value={draft.code}
                  onChange={(e) => setDraft({ ...draft, code: e.target.value })}
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-y border-[#EEF4FC]">
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#0B1F4B]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.whatsapp}
                    onChange={(e) =>
                      setDraft({ ...draft, whatsapp: e.target.checked })
                    }
                    className="rounded border-[#DCE7F5] text-[#1D4ED8]"
                  />
                  <span>WhatsApp</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.email}
                    onChange={(e) =>
                      setDraft({ ...draft, email: e.target.checked })
                    }
                    className="rounded border-[#DCE7F5] text-[#1D4ED8]"
                  />
                  <span>Email</span>
                </label>
              </div>
              <ToggleSwitch
                checked={draft.active}
                onChange={() => setDraft({ ...draft, active: !draft.active })}
                label={draft.active ? 'Aktif' : 'Nonaktif'}
              />
            </div>

            <div>
              <FieldLabel>Subjek email</FieldLabel>
              <input
                type="text"
                value={draft.emailSubject}
                onChange={(e) =>
                  setDraft({ ...draft, emailSubject: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel>Isi pesan</FieldLabel>
              <textarea
                rows={4}
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                className="w-full rounded-lg border border-[#DCE7F5] bg-white p-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] text-[#647DA6] mr-1">
                  Sisipkan variabel:
                </span>
                {TEMPLATE_VARIABLES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => insertVariable(v)}
                    className="px-2 py-0.5 rounded-md bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] font-mono-tabular text-[11px] font-semibold hover:bg-[#DBEAFE]"
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Pratinjau WA & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#047857]">
                  <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>Pratinjau WhatsApp</span>
                </div>
                <p className="text-xs text-[#0B1F4B] leading-relaxed">
                  {renderPreviewText(draft.body)}
                </p>
              </div>

              <div className="rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#647DA6]">
                  <Mail className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>Pratinjau Email</span>
                </div>
                <div className="text-xs font-bold text-[#0B1F4B]">
                  {renderPreviewText(draft.emailSubject)}
                </div>
                <p className="text-xs text-[#344B73] leading-relaxed line-clamp-3">
                  {renderPreviewText(draft.body)}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EEF4FC] flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onSaveTemplate(draft, false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                Simpan template
              </button>
              <button
                type="button"
                onClick={() =>
                  onToast(`Uji template ${draft.name} dikirim ke 0812-0000-0001.`)
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Kirim uji</span>
              </button>
            </div>
          </section>
        )}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddTemplate}
            className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md p-5 shadow-[0_6px_20px_rgba(12,34,88,0.14)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Tambah template pesan
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div>
              <FieldLabel>Nama template</FieldLabel>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Mis. Ucapan terima kasih check-out"
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Kode unik</FieldLabel>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="Mis. checkout_thanks"
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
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
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 12 — PENGATURAN TAMPILAN
========================================================= */
interface PengaturanTampilanViewProps {
  settings: AppearanceSettingsState;
  onSave: (next: AppearanceSettingsState) => void;
  onToast: (msg: string) => void;
}

const ACCENT_SWATCHES: { color: AppearanceSettingsState['accentColor']; name: string }[] =
  [
    { color: '#1D4ED8', name: 'Biru VOSS' },
    { color: '#047857', name: 'Hijau Pinus' },
    { color: '#0B235A', name: 'Navy Gelap' },
  ];

export const PengaturanTampilanView: React.FC<PengaturanTampilanViewProps> = ({
  settings,
  onSave,
  onToast,
}) => {
  const [draft, setDraft] = React.useState<AppearanceSettingsState>(settings);

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Pengaturan Tampilan
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Pengaturan Tampilan
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Branding dan tampilan halaman booking publik.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onSave(draft);
            onToast('Pengaturan tampilan disimpan.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 self-start sm:self-auto"
        >
          Simpan perubahan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 items-start">
        <div className="space-y-5">
          {/* Kartu Branding */}
          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
            <h2 className="text-base font-bold text-[#0B1F4B]">Branding</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Nama brand</FieldLabel>
                <input
                  type="text"
                  value={draft.brandName}
                  onChange={(e) =>
                    setDraft({ ...draft, brandName: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Tagline</FieldLabel>
                <input
                  type="text"
                  value={draft.tagline}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Warna aksen</FieldLabel>
              <div className="flex flex-wrap items-center gap-3">
                {ACCENT_SWATCHES.map((sw) => {
                  const selected = draft.accentColor === sw.color;
                  return (
                    <button
                      key={sw.color}
                      type="button"
                      onClick={() => setDraft({ ...draft, accentColor: sw.color })}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-[#F8FBFF] border-[#1D4ED8] text-[#0B1F4B]'
                          : 'bg-white border-[#DCE7F5] text-[#344B73]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded border border-black/10"
                        style={{ backgroundColor: sw.color }}
                      />
                      <span className="font-mono-tabular">{sw.color}</span>
                      <span className="text-[#647DA6] font-normal">{sw.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-lg bg-[#059669] text-white flex items-center justify-center">
                    <TreePine className="w-5 h-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#0B1F4B]">Logo brand</div>
                    <div className="text-[11px] text-[#647DA6]">SVG placeholder</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToast('Logo SVG placeholder diperbarui.')}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8]"
                >
                  Unggah
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-lg bg-[#0B235A] text-white font-bold text-xs flex items-center justify-center">
                    LP
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#0B1F4B]">Favicon</div>
                    <div className="text-[11px] text-[#647DA6]">32×32 px SVG</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToast('Favicon placeholder diperbarui.')}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:text-[#1D4ED8]"
                >
                  Unggah
                </button>
              </div>
            </div>
          </section>

          {/* Kartu Halaman Publik */}
          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
            <h2 className="text-base font-bold text-[#0B1F4B]">Halaman publik</h2>
            <div>
              <FieldLabel>Judul hero</FieldLabel>
              <input
                type="text"
                value={draft.heroTitle}
                onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Deskripsi hero</FieldLabel>
              <textarea
                rows={3}
                value={draft.heroDescription}
                onChange={(e) =>
                  setDraft({ ...draft, heroDescription: e.target.value })
                }
                className="w-full rounded-lg border border-[#DCE7F5] bg-white p-3 text-sm text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0B1F4B]">
                  Tampilkan harga per malam
                </span>
                <ToggleSwitch
                  checked={draft.showPrice}
                  onChange={() =>
                    setDraft({ ...draft, showPrice: !draft.showPrice })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0B1F4B]">
                  Tampilkan sisa kavling
                </span>
                <ToggleSwitch
                  checked={draft.showRemainingSlots}
                  onChange={() =>
                    setDraft({
                      ...draft,
                      showRemainingSlots: !draft.showRemainingSlots,
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0B1F4B]">
                  Tampilkan rating 4.9 · 320+ ulasan
                </span>
                <ToggleSwitch
                  checked={draft.showRating}
                  onChange={() =>
                    setDraft({ ...draft, showRating: !draft.showRating })
                  }
                />
              </div>
            </div>
          </section>
        </div>

        {/* Kartu Pratinjau */}
        <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4 lg:sticky lg:top-[84px]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1F4B]">Pratinjau</h2>
            <span className="font-mono-tabular text-[11px] font-semibold text-[#647DA6]">
              {draft.accentColor}
            </span>
          </div>

          <div className="rounded-xl border border-[#DCE7F5] overflow-hidden bg-[#F4F8FD]">
            <div className="bg-white px-4 py-3 border-b border-[#DCE7F5] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#059669] text-white flex items-center justify-center">
                  <TreePine className="w-4 h-4" strokeWidth={1.8} />
                </span>
                <div>
                  <div className="text-xs font-bold text-[#0B1F4B]">
                    {draft.brandName}
                  </div>
                  <div className="text-[10px] text-[#647DA6]">Cikole, Lembang</div>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-[#647DA6]">
                VOSS
              </span>
            </div>

            <div className="p-4 space-y-3">
              <div className="text-base font-extrabold text-[#0B1F4B] leading-snug">
                {draft.heroTitle}
              </div>
              <p className="text-[11px] text-[#344B73] leading-relaxed">
                {draft.heroDescription}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                {draft.showRating && (
                  <span className="px-2 py-0.5 rounded-md bg-white border border-[#DCE7F5] font-semibold text-[#0B1F4B]">
                    4.9 · 320+ ulasan
                  </span>
                )}
                {draft.showRemainingSlots && (
                  <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] border border-[#C7DDFC] font-semibold text-[#1D4ED8]">
                    Tersisa 2
                  </span>
                )}
                {draft.showPrice && (
                  <span className="font-mono-tabular font-bold text-[#0B1F4B]">
                    Rp450.000/malam
                  </span>
                )}
              </div>

              <button
                type="button"
                className="w-full h-9 rounded-lg text-xs font-semibold text-white transition-colors"
                style={{ backgroundColor: draft.accentColor }}
              >
                Pilih tanggal &amp; kavling
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

/* =========================================================
   PENGATURAN LABEL & JUDUL MENU (MULTI-WISATA)
========================================================= */
interface PengaturanLabelViewProps {
  settings: NavigationLabelsSettings;
  onSave: (next: NavigationLabelsSettings) => void;
  onToast: (msg: string) => void;
}

const LABEL_PRESETS: Record<string, NavigationLabelsSettings> = {
  'Camping Ground (Default)': INITIAL_NAVIGATION_LABELS,
  'Villa & Resort': {
    groups: {
      operasional: 'Operasional',
      masterCamp: 'Master Properti',
      keuangan: 'Keuangan',
      lainnya: 'Lainnya',
      pengaturan: 'Pengaturan',
    },
    titles: {
      dashboard: 'Dashboard',
      reservasi: 'Booking Villa',
      scan_qr: 'Check-in Tamu',
      lahan: 'Kawasan',
      spot: 'Klaster',
      kavling: 'Unit Villa',
      paket: 'Paket Menginap',
      fasilitas: 'Fasilitas & Add-on',
      voucher: 'Promo & Voucher',
      pelanggan: 'Tamu',
      pengaturan_label: 'Label & Judul Menu',
    },
    publicLabels: {
      unitSingular: 'Unit Villa',
      areaLabel: 'Kawasan',
      spotLabel: 'Klaster',
      paketLabel: 'Paket',
      fasilitasLabel: 'Fasilitas',
    },
  },
  'Taman Wisata & Wahana': {
    groups: {
      operasional: 'Operasional',
      masterCamp: 'Master Wisata',
      keuangan: 'Keuangan',
      lainnya: 'Lainnya',
      pengaturan: 'Pengaturan',
    },
    titles: {
      dashboard: 'Dashboard',
      reservasi: 'Tiket & Reservasi',
      scan_qr: 'Gerbang Scan QR',
      lahan: 'Lokasi Wisata',
      spot: 'Zona Wahana',
      kavling: 'Area & Gazebo',
      paket: 'Paket Tiket',
      fasilitas: 'Fasilitas & Sewa',
      voucher: 'Voucher Wisata',
      pelanggan: 'Pengunjung',
      pengaturan_label: 'Label & Judul Menu',
    },
    publicLabels: {
      unitSingular: 'Area / Gazebo',
      areaLabel: 'Lokasi',
      spotLabel: 'Zona',
      paketLabel: 'Paket Tiket',
      fasilitasLabel: 'Fasilitas',
    },
  },
};

export const PengaturanLabelView: React.FC<PengaturanLabelViewProps> = ({
  settings,
  onSave,
  onToast,
}) => {
  const [draft, setDraft] = React.useState<NavigationLabelsSettings>(settings);

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(settings);

  const handleSave = () => {
    onSave(draft);
    onToast('Label judul menu & grup berhasil diperbarui.');
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / {settings.groups.pengaturan} / {settings.titles.pengaturan_label}
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            {settings.titles.pengaturan_label}
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Ubah teks judul menu, nama grup sidebar, dan istilah halaman publik agar sesuai dengan jenis usaha wisata Anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDraft(INITIAL_NAVIGATION_LABELS)}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] h-9"
          >
            Reset default
          </button>
          <button
            type="button"
            disabled={!isDirty}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-50 h-9"
          >
            <Tags className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Simpan perubahan</span>
          </button>
        </div>
      </div>

      {/* Preset template wisata */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
        <h2 className="text-sm font-bold text-[#0B1F4B]">Template istilah cepat</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(LABEL_PRESETS).map(([label, preset]) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setDraft(preset);
                onToast(`Template "${label}" dimuat ke draf. Klik Simpan untuk menerapkan.`);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] hover:bg-[#DBEAFE]"
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Nama Grup Sidebar */}
        <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3.5">
          <h2 className="text-base font-bold text-[#0B1F4B]">Nama grup menu sidebar</h2>
          {(
            [
              { key: 'operasional', label: 'Grup 1 (Operasional)' },
              { key: 'masterCamp', label: 'Grup 2 (Master Camp / Master Wisata)' },
              { key: 'keuangan', label: 'Grup 3 (Keuangan)' },
              { key: 'lainnya', label: 'Grup 4 (Lainnya)' },
              { key: 'pengaturan', label: 'Grup 5 (Pengaturan)' },
            ] as const
          ).map((g) => (
            <div key={g.key}>
              <FieldLabel>{g.label}</FieldLabel>
              <input
                type="text"
                value={draft.groups[g.key]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    groups: { ...draft.groups, [g.key]: e.target.value },
                  })
                }
                className={inputClass}
              />
            </div>
          ))}
        </section>

        {/* Istilah Halaman Publik */}
        <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3.5">
          <h2 className="text-base font-bold text-[#0B1F4B]">Istilah halaman booking publik</h2>
          {(
            [
              { key: 'areaLabel', label: 'Label Lahan / Lokasi' },
              { key: 'spotLabel', label: 'Label Spot / Zona' },
              { key: 'unitSingular', label: 'Label Kavling / Unit Sewa' },
              { key: 'paketLabel', label: 'Label Paket' },
              { key: 'fasilitasLabel', label: 'Label Fasilitas' },
            ] as const
          ).map((p) => (
            <div key={p.key}>
              <FieldLabel>{p.label}</FieldLabel>
              <input
                type="text"
                value={draft.publicLabels[p.key]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    publicLabels: { ...draft.publicLabels, [p.key]: e.target.value },
                  })
                }
                className={inputClass}
              />
            </div>
          ))}
        </section>
      </div>

      {/* Nama Judul Menu & Halaman */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
        <h2 className="text-base font-bold text-[#0B1F4B]">Judul menu &amp; halaman admin</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(
            [
              { key: 'dashboard', label: 'Menu Dashboard' },
              { key: 'reservasi', label: 'Menu Reservasi' },
              { key: 'scan_qr', label: 'Menu Scan QR' },
              { key: 'lahan', label: 'Menu Lahan' },
              { key: 'spot', label: 'Menu Spot' },
              { key: 'kavling', label: 'Menu Kavling' },
              { key: 'paket', label: 'Menu Paket' },
              { key: 'fasilitas', label: 'Menu Fasilitas' },
              { key: 'voucher', label: 'Menu Voucher' },
              { key: 'pelanggan', label: 'Menu Pelanggan' },
              { key: 'pengaturan_label', label: 'Menu Label & Judul' },
            ] as const
          ).map((item) => (
            <div key={item.key}>
              <FieldLabel>{item.label}</FieldLabel>
              <input
                type="text"
                value={draft.titles[item.key]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    titles: { ...draft.titles, [item.key]: e.target.value },
                  })
                }
                className={inputClass}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

