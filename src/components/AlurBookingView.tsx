import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  GripVertical,
  Lock,
  Pencil,
  X,
} from 'lucide-react';
import {
  BookingFlowChannel,
  BookingFlowChannelConfig,
  BookingFlowStep,
} from '../types/reservation';

interface AlurBookingViewProps {
  configs: Record<BookingFlowChannel, BookingFlowChannelConfig>;
  onChangeChannelSteps: (
    channel: BookingFlowChannel,
    nextSteps: BookingFlowStep[]
  ) => void;
  onSaveNewVersion: (channel: BookingFlowChannel) => void;
  onToast: (msg: string) => void;
}

const OUTLET_OPTIONS = ['Cikole', 'Ciwidey'];

const GUARDRAIL_RULES = [
  'Pilih produk, Pilih tanggal, Konfirmasi selalu aktif.',
  'Review harus sebelum Pembayaran.',
  'Konfirmasi selalu paling akhir.',
  'Satu langkah tidak boleh dobel.',
];

export const AlurBookingView: React.FC<AlurBookingViewProps> = ({
  configs,
  onChangeChannelSteps,
  onSaveNewVersion,
  onToast,
}) => {
  const [activeChannel, setActiveChannel] =
    React.useState<BookingFlowChannel>('online');
  const [selectedOutlet, setSelectedOutlet] = React.useState('Cikole');
  const [versionModalOpen, setVersionModalOpen] = React.useState(false);

  // Drag-and-drop state
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);

  // Tooltip for locked required switch
  const [lockedTooltipStepId, setLockedTooltipStepId] = React.useState<
    string | null
  >(null);

  // Inline label editing state
  const [editingStepId, setEditingStepId] = React.useState<string | null>(null);
  const [editingLabelValue, setEditingLabelValue] = React.useState('');

  const currentConfig = configs[activeChannel];
  const steps = currentConfig.steps;
  const activeSteps = steps.filter((s) => s.active);

  React.useEffect(() => {
    setEditingStepId(null);
    setDragIndex(null);
    setDragOverIndex(null);
    setLockedTooltipStepId(null);
  }, [activeChannel]);

  const handleOutletChange = (nextOutlet: string) => {
    setSelectedOutlet(nextOutlet);
    onToast(`Menampilkan alur booking untuk outlet ${nextOutlet}.`);
  };

  const reorderSteps = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= steps.length ||
      toIndex >= steps.length
    ) {
      return;
    }

    const dragged = steps[fromIndex];
    const lastIndex = steps.length - 1;

    // Pagar pengaman: Konfirmasi harus selalu berada di posisi paling akhir
    if (dragged.key === 'confirmation' && toIndex !== lastIndex) {
      onToast('Konfirmasi harus paling akhir.');
      return;
    }
    if (
      steps[lastIndex]?.key === 'confirmation' &&
      toIndex === lastIndex &&
      dragged.key !== 'confirmation'
    ) {
      onToast('Konfirmasi harus paling akhir.');
      return;
    }

    const copy = [...steps];
    const [removed] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, removed);
    onChangeChannelSteps(activeChannel, copy);
  };

  const handleArrowMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= steps.length) return;
    reorderSteps(index, target);
  };

  const handleToggleActive = (step: BookingFlowStep) => {
    if (step.required) {
      setLockedTooltipStepId(step.id);
      window.setTimeout(() => {
        setLockedTooltipStepId((curr) => (curr === step.id ? null : curr));
      }, 2400);
      return;
    }

    const nextActive = !step.active;
    const nextSteps = steps.map((s) =>
      s.id === step.id ? { ...s, active: nextActive } : s
    );
    onChangeChannelSteps(activeChannel, nextSteps);
    onToast(
      `Langkah ${step.title} ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`
    );
  };

  const handleToggleKtp = (step: BookingFlowStep) => {
    const nextVal = !step.ktpRequired;
    const nextSteps = steps.map((s) =>
      s.id === step.id ? { ...s, ktpRequired: nextVal } : s
    );
    onChangeChannelSteps(activeChannel, nextSteps);
    onToast(
      nextVal
        ? 'Validasi KTP wajib diaktifkan pada Data tamu.'
        : 'Validasi KTP wajib dinonaktifkan.'
    );
  };

  const startEditLabel = (step: BookingFlowStep) => {
    setEditingStepId(step.id);
    setEditingLabelValue(step.label ?? '');
  };

  const saveEditLabel = (step: BookingFlowStep) => {
    const trimmed = editingLabelValue.trim();
    const nextSteps = steps.map((s) =>
      s.id === step.id ? { ...s, label: trimmed || undefined } : s
    );
    onChangeChannelSteps(activeChannel, nextSteps);
    setEditingStepId(null);
    onToast(`Label langkah ${step.title} diperbarui.`);
  };

  return (
    <div className="space-y-5">
      {/* 1. Header halaman */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Lainnya / Alur Booking
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Alur Booking
          </h1>
          <p className="text-sm text-[#647DA6] mt-0.5">
            Atur urutan langkah booking camp untuk halaman online dan front office.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            aria-label="Pilih outlet"
            value={selectedOutlet}
            onChange={(e) => handleOutletChange(e.target.value)}
            className="h-9 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#0F1E3D] focus:border-[#1D4ED8] focus:outline-none"
          >
            {OUTLET_OPTIONS.map((outlet) => (
              <option key={outlet} value={outlet}>
                {outlet}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setVersionModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 transition-colors"
          >
            Simpan sebagai versi baru
          </button>
        </div>
      </div>

      {/* 2. Tab channel + badge versi */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Pilih channel alur booking"
            className="inline-flex items-center p-1 rounded-xl bg-[#EEF4FC] border border-[#DCE7F5] gap-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeChannel === 'online'}
              onClick={() => setActiveChannel('online')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeChannel === 'online'
                  ? 'bg-white text-[#1D4ED8] border border-[#C7DDFC] shadow-[0_1px_2px_rgba(12,34,88,0.05)]'
                  : 'text-[#647DA6] border border-transparent hover:text-[#344B73]'
              }`}
            >
              Online
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeChannel === 'admin'}
              onClick={() => setActiveChannel('admin')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeChannel === 'admin'
                  ? 'bg-white text-[#1D4ED8] border border-[#C7DDFC] shadow-[0_1px_2px_rgba(12,34,88,0.05)]'
                  : 'text-[#647DA6] border border-transparent hover:text-[#344B73]'
              }`}
            >
              Admin / Front Office
            </button>
          </div>

          <span className="inline-flex items-center self-start sm:self-auto rounded-lg px-3 py-1.5 text-[11px] font-mono-tabular font-semibold bg-white border border-[#E0E9F6] text-[#0B1F4B]">
            {currentConfig.templateCode} · Versi {currentConfig.version} ·{' '}
            {currentConfig.status}
          </span>
        </div>

        <p className="text-xs text-[#647DA6]">
          {activeChannel === 'online'
            ? 'Dipakai halaman booking publik — customer mengisi sendiri.'
            : 'Dipakai modal Buat reservasi baru oleh front desk (walk-in / telepon).'}
        </p>
      </div>

      {/* 3. Konten grid 1.4fr + 1fr */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 items-start">
        {/* Kiri: Kartu Langkah booking */}
        <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Langkah booking
              </h2>
              <p className="text-xs text-[#647DA6] mt-0.5">
                Seret pegangan untuk mengubah urutan.
              </p>
            </div>
            <span className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-mono-tabular font-semibold bg-[#F4F8FD] border border-[#DCE7F5] text-[#344B73] shrink-0">
              {steps.length} langkah
            </span>
          </div>

          <div className="space-y-2">
            {steps.map((s, idx) => {
              const isDragging = dragIndex === idx;
              const isDragOver = dragOverIndex === idx && dragIndex !== idx;
              const showTooltip = lockedTooltipStepId === s.id;

              return (
                <div
                  key={s.id}
                  draggable
                  onDragStart={(e) => {
                    setDragIndex(idx);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', s.id);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverIndex !== idx) {
                      setDragOverIndex(idx);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === idx) {
                      setDragOverIndex(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null) {
                      reorderSteps(dragIndex, idx);
                    }
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`px-3.5 py-3 rounded-xl border transition-colors flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                    isDragOver
                      ? 'bg-[#EFF6FF] border-[#1D4ED8]'
                      : s.active
                      ? 'bg-white border-[#E0E9F6] hover:border-[#C7DDFC]'
                      : 'bg-[#F4F8FD] border-[#DCE7F5] opacity-75'
                  } ${isDragging ? 'opacity-45' : ''}`}
                >
                  {/* Kiri: 1. Grip, 2. Nomor, 3. Nama + kode mono di bawah */}
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span
                      title="Seret untuk mengubah urutan"
                      className="text-[#647DA6] hover:text-[#0B1F4B] cursor-grab active:cursor-grabbing shrink-0"
                    >
                      <GripVertical className="w-4 h-4" strokeWidth={1.8} />
                    </span>

                    <span className="w-6 h-6 rounded-md bg-[#EFF6FF] border border-[#C7DDFC] text-[#1D4ED8] font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#0B1F4B] leading-snug truncate">
                        {s.title}
                      </div>
                      <div className="font-mono-tabular text-[11px] text-[#647DA6] leading-tight mt-0.5 truncate">
                        {s.key}
                      </div>
                    </div>
                  </div>

                  {/* Tengah: 4. Badge Wajib/Opsional + 5. Label tampilan langkah / Keterangan */}
                  <div className="flex items-center gap-2.5 sm:w-[250px] shrink-0">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold border shrink-0 ${
                        s.required
                          ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#C7DDFC]'
                          : 'bg-[#F4F8FE] text-[#475569] border-[#DCE7F5]'
                      }`}
                    >
                      {s.required ? 'Wajib' : 'Opsional'}
                    </span>

                    <div className="min-w-0 flex-1">
                      {s.key === 'guests' ? (
                        <label className="inline-flex items-center gap-2 text-xs text-[#344B73] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={Boolean(s.ktpRequired)}
                            onChange={() => handleToggleKtp(s)}
                            className="w-3.5 h-3.5 rounded border-[#DCE7F5] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                          />
                          <span className="text-xs text-[#647DA6] font-medium">
                            KTP wajib
                          </span>
                        </label>
                      ) : editingStepId === s.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={editingLabelValue}
                            onChange={(e) =>
                              setEditingLabelValue(e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEditLabel(s);
                              if (e.key === 'Escape') setEditingStepId(null);
                            }}
                            placeholder="Label langkah..."
                            className="h-7 w-full min-w-[90px] rounded-md border border-[#1D4ED8] bg-white px-2 text-xs text-[#0F1E3D] focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => saveEditLabel(s)}
                            aria-label="Simpan label"
                            className="w-6 h-6 rounded-md bg-[#1D4ED8] text-white flex items-center justify-center shrink-0"
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingStepId(null)}
                            aria-label="Batal ubah label"
                            className="w-6 h-6 rounded-md border border-[#DCE7F5] text-[#647DA6] flex items-center justify-center shrink-0"
                          >
                            <X className="w-3.5 h-3.5" strokeWidth={2} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 min-w-0 group">
                          <span className="text-xs text-[#647DA6] truncate">
                            {s.label || s.extraNote || '—'}
                          </span>
                          <button
                            type="button"
                            onClick={() => startEditLabel(s)}
                            title="Ubah label tampilan"
                            aria-label={`Ubah label ${s.title}`}
                            className="text-[#8FA5C6] hover:text-[#1D4ED8] opacity-70 hover:opacity-100 transition-opacity shrink-0"
                          >
                            <Pencil className="w-3 h-3" strokeWidth={1.8} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Kanan: 6. Panah naik/turun + 7. Toggle switch */}
                  <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleArrowMove(idx, -1)}
                      aria-label={`Naikkan ${s.title}`}
                      className="w-7 h-7 rounded-lg border border-[#DCE7F5] bg-white text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors"
                    >
                      <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === steps.length - 1}
                      onClick={() => handleArrowMove(idx, 1)}
                      aria-label={`Turunkan ${s.title}`}
                      className="w-7 h-7 rounded-lg border border-[#DCE7F5] bg-white text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors"
                    >
                      <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>

                    <div
                      className="relative pl-1 flex items-center"
                      onMouseEnter={() => {
                        if (s.required) setLockedTooltipStepId(s.id);
                      }}
                      onMouseLeave={() => {
                        if (s.required) {
                          setLockedTooltipStepId((curr) =>
                            curr === s.id ? null : curr
                          );
                        }
                      }}
                    >
                      <button
                        type="button"
                        role="switch"
                        aria-checked={s.active}
                        aria-disabled={s.required}
                        aria-label={`Status langkah ${s.title}`}
                        title={
                          s.required
                            ? 'Langkah wajib tidak bisa dinonaktifkan.'
                            : s.active
                            ? `Nonaktifkan ${s.title}`
                            : `Aktifkan ${s.title}`
                        }
                        onClick={() => handleToggleActive(s)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors inline-flex items-center ${
                          s.required
                            ? 'bg-[#93B8F3] opacity-60 cursor-not-allowed'
                            : s.active
                            ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] cursor-pointer'
                            : 'bg-[#CBD8EC] hover:bg-[#B4C6E4] cursor-pointer'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                            s.active ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>

                      {s.required && showTooltip && (
                        <div
                          role="tooltip"
                          className="absolute right-0 bottom-full mb-2 z-20 whitespace-nowrap px-2.5 py-1.5 rounded-lg bg-[#0F244D] text-white text-[11px] font-medium shadow-[0_4px_12px_rgba(12,34,88,0.18)] pointer-events-none"
                        >
                          Langkah wajib tidak bisa dinonaktifkan.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Kanan: Tiga kartu bertumpuk */}
        <div className="space-y-4">
          {/* 1. Kartu Pratinjau stepper */}
          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Pratinjau stepper
              </h2>
              <span className="text-[11px] font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#C7DDFC] rounded-md px-2 py-0.5">
                {activeChannel === 'online' ? 'Online' : 'Admin / Front Office'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] flex flex-wrap items-center gap-2">
              {activeSteps.map((s, idx) => (
                <React.Fragment key={s.id}>
                  <div className="inline-flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] font-mono-tabular font-bold flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-white border border-[#DCE7F5] text-[#344B73]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-[#0B1F4B]">
                      {s.label?.trim() || s.previewLabel || s.title}
                    </span>
                  </div>
                  {idx < activeSteps.length - 1 && (
                    <span className="text-[#8FA5C6] text-xs">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </section>

          {/* 2. Kartu Pagar pengaman */}
          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#1D4ED8] shrink-0" strokeWidth={1.8} />
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Pagar pengaman
              </h2>
            </div>

            <ul className="space-y-1.5 text-xs text-[#344B73]">
              {GUARDRAIL_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] mt-1.5 shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Kartu Info versi */}
          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
            <h2 className="text-base font-bold text-[#0B1F4B]">Info versi</h2>
            <div className="space-y-1 text-xs text-[#344B73] leading-relaxed">
              <p>Berlaku untuk 10 booking aktif.</p>
              <p>Perubahan tidak mengubah booking lama.</p>
              <p>Versi lama tetap tersimpan.</p>
            </div>
            <div className="pt-2.5 border-t border-[#EEF4FC] flex items-center justify-between gap-2 text-xs">
              <span className="text-[#647DA6]">
                Outlet:{' '}
                <strong className="font-semibold text-[#0B1F4B]">
                  {selectedOutlet}
                </strong>
              </span>
              <span className="font-mono-tabular text-[11px] text-[#647DA6]">
                {currentConfig.templateCode}
              </span>
            </div>
          </section>
        </div>
      </div>

      {/* Modal konfirmasi Simpan sebagai versi baru */}
      {versionModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_8px_24px_rgba(12,34,88,0.16)] max-w-md w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#0B1F4B]">
                  Buat Versi {currentConfig.version + 1} (draf) untuk{' '}
                  <span className="font-mono-tabular">
                    {currentConfig.templateCode}
                  </span>
                  ?
                </h3>
                <p className="text-xs text-[#647DA6] mt-1.5 leading-relaxed">
                  Perubahan urutan dan status langkah pada channel{' '}
                  {activeChannel === 'online'
                    ? 'Online'
                    : 'Admin / Front Office'}{' '}
                  akan disimpan sebagai draf versi baru tanpa memengaruhi
                  booking lama.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVersionModalOpen(false)}
                aria-label="Tutup modal"
                className="w-7 h-7 rounded-lg border border-[#DCE7F5] text-[#647DA6] hover:text-[#0B1F4B] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EEF4FC]">
              <button
                type="button"
                onClick={() => setVersionModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#DCE7F5] bg-white text-[#344B73] hover:border-[#93B8F3]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveNewVersion(activeChannel);
                  setVersionModalOpen(false);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                Buat versi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
