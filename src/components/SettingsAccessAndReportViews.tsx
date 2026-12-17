import React from 'react';
import {
  Check,
  Plus,
  Search,
  ShieldAlert,
  TreePine,
  UserPlus,
  X,
} from 'lucide-react';
import { ALL_PERMISSION_KEYS } from '../data/campMasterAndSettings';
import {
  ReportSettingsState,
  RoleDefinition,
  StaffUser,
} from '../types/reservation';

const FieldLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
    {children}
  </label>
);

const inputClass =
  'h-10 w-full rounded-lg border border-[#DCE7F5] bg-white px-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none';

/* =========================================================
   PROMPT 13 — PENGGUNA
========================================================= */
interface PenggunaViewProps {
  users: StaffUser[];
  roles: RoleDefinition[];
  onInviteUser: (u: StaffUser) => void;
  onChangeUserRole: (id: string, role: string) => void;
  onToggleUserStatus: (id: string) => void;
}

export const PenggunaView: React.FC<PenggunaViewProps> = ({
  users,
  roles,
  onInviteUser,
  onChangeUserRole,
  onToggleUserStatus,
}) => {
  const [search, setSearch] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('Semua');
  const [statusFilter, setStatusFilter] = React.useState<'Semua' | 'Aktif' | 'Nonaktif'>('Semua');
  const [inviteOpen, setInviteOpen] = React.useState(false);

  const [formName, setFormName] = React.useState('');
  const [formEmail, setFormEmail] = React.useState('');
  const [formRole, setFormRole] = React.useState('Front desk');
  const [formOutlet, setFormOutlet] = React.useState('Cikole');

  const filtered = users.filter((u) => {
    if (roleFilter !== 'Semua' && u.role !== roleFilter) return false;
    if (statusFilter !== 'Semua' && u.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${u.name} ${u.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activeCount = users.filter((u) => u.status === 'Aktif').length;
  const inactiveCount = users.length - activeCount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) return;
    onInviteUser({
      id: `usr-${Date.now()}`,
      name: formName.trim(),
      email: formEmail.trim(),
      role: formRole,
      outlet: formOutlet,
      status: 'Aktif',
    });
    setFormName('');
    setFormEmail('');
    setInviteOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Pengguna
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Pengguna
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Kelola staf dan akun yang bisa mengakses dashboard outlet.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" strokeWidth={1.8} />
          <span>Undang pengguna</span>
        </button>
      </div>

      {/* 3 kartu ringkasan */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Total pengguna
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#0B1F4B] mt-1">
            {users.length} pengguna
          </div>
        </div>
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Aktif
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#047857] mt-1">
            {activeCount} aktif
          </div>
        </div>
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Nonaktif
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#475569] mt-1">
            {inactiveCount} nonaktif
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#647DA6] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau email..."
            className="h-10 w-full rounded-lg border border-[#DCE7F5] bg-white pl-9 pr-3 text-sm text-[#0F1E3D] placeholder:text-[#8FA5C6] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-10 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#344B73]"
        >
          <option value="Semua">Semua peran</option>
          {roles.map((r) => (
            <option key={r.id} value={r.name}>
              {r.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'Semua' | 'Aktif' | 'Nonaktif')
          }
          className="h-10 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#344B73]"
        >
          <option value="Semua">Semua status</option>
          <option value="Aktif">Aktif</option>
          <option value="Nonaktif">Nonaktif</option>
        </select>
      </section>

      {/* Tabel Pengguna */}
      <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Nama
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Email
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Peran
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                  Outlet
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
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FBFF]">
                  <td className="px-4 py-3 font-semibold text-[#0B1F4B]">
                    {u.name}
                  </td>
                  <td className="px-4 py-3 font-mono-tabular text-xs text-[#344B73]">
                    {u.email}
                  </td>
                  <td className="px-4 py-3 text-[#0F1E3D]">{u.role}</td>
                  <td className="px-4 py-3 text-[#344B73]">{u.outlet}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        u.status === 'Aktif'
                          ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                          : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2 justify-end">
                      <select
                        aria-label={`Ubah peran ${u.name}`}
                        value={u.role}
                        onChange={(e) => onChangeUserRole(u.id, e.target.value)}
                        className="h-8 rounded-lg border border-[#DCE7F5] bg-white px-2 text-xs text-[#344B73] focus:border-[#1D4ED8] focus:outline-none"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.name}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onToggleUserStatus(u.id)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                      >
                        {u.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-[#EEF4FC] bg-[#F8FBFF] text-xs text-[#647DA6]">
          Hak akses tiap peran diatur di halaman Peran &amp; Izin.
        </div>
      </section>

      {inviteOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md p-5 shadow-[0_6px_20px_rgba(12,34,88,0.14)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Undang pengguna
              </h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div>
              <FieldLabel>Nama lengkap</FieldLabel>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Nama staf"
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Email</FieldLabel>
              <input
                type="email"
                required
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="nama@lembayungpinus.id"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Peran</FieldLabel>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  className={inputClass}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel>Outlet</FieldLabel>
                <select
                  value={formOutlet}
                  onChange={(e) => setFormOutlet(e.target.value)}
                  className={inputClass}
                >
                  <option value="Cikole">Cikole</option>
                  <option value="Semua outlet">Semua outlet</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
              >
                Kirim undangan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   PROMPT 14 — PERAN & IZIN
========================================================= */
interface PeranIzinViewProps {
  roles: RoleDefinition[];
  onSaveRoleMatrix: (nextRoles: RoleDefinition[], highlightedRoleName: string) => void;
  onAddRole: (name: string, copyFromId: string) => void;
}

export const PeranIzinView: React.FC<PeranIzinViewProps> = ({
  roles,
  onSaveRoleMatrix,
  onAddRole,
}) => {
  const [draftRoles, setDraftRoles] = React.useState<RoleDefinition[]>(roles);
  const [selectedRoleId, setSelectedRoleId] = React.useState(
    roles[3]?.id || roles[0]?.id || ''
  );
  const [addOpen, setAddOpen] = React.useState(false);
  const [newRoleName, setNewRoleName] = React.useState('');
  const [copyFromId, setCopyFromId] = React.useState(roles[0]?.id || '');

  React.useEffect(() => {
    setDraftRoles(roles);
  }, [roles]);

  const highlightedRole =
    draftRoles.find((r) => r.id === selectedRoleId) || draftRoles[0];

  const togglePermission = (roleId: string, perm: string) => {
    setDraftRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r;
        const has = r.permissions.includes(perm);
        return {
          ...r,
          permissions: has
            ? r.permissions.filter((p) => p !== perm)
            : [...r.permissions, perm],
        };
      })
    );
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    onAddRole(newRoleName.trim(), copyFromId);
    setNewRoleName('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Peran &amp; Izin
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Peran &amp; Izin
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Atur hak akses setiap peran pengguna.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() =>
              onSaveRoleMatrix(draftRoles, highlightedRole?.name || 'Finance')
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8] h-9"
          >
            Simpan
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9"
          >
            <Plus className="w-4 h-4" strokeWidth={1.8} />
            <span>Tambah peran</span>
          </button>
        </div>
      </div>

      {/* 3 kartu ringkasan */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Peran
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#0B1F4B] mt-1">
            {draftRoles.length} peran
          </div>
        </div>
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Izin sistem
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#1D4ED8] mt-1">
            {ALL_PERMISSION_KEYS.length} izin
          </div>
        </div>
        <div className="bg-white border border-[#E0E9F6] rounded-2xl p-4 shadow-[0_2px_10px_rgba(12,34,88,0.04)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Total pengguna
          </div>
          <div className="text-xl font-bold font-mono-tabular text-[#0B1F4B] mt-1">
            {draftRoles.reduce((s, r) => s + r.userCount, 0)} pengguna
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-5 items-start">
        {/* Kiri: Daftar peran */}
        <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-3 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-1.5">
          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
            Daftar peran
          </div>
          {draftRoles.map((r) => {
            const active = r.id === selectedRoleId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRoleId(r.id)}
                className={`w-full text-left p-2.5 rounded-xl transition-colors ${
                  active
                    ? 'bg-[#EFF6FF] border border-[#C7DDFC]'
                    : 'hover:bg-[#F8FBFF] border border-transparent'
                }`}
              >
                <div
                  className={`text-xs font-bold ${
                    active ? 'text-[#1D4ED8]' : 'text-[#0B1F4B]'
                  }`}
                >
                  {r.name}
                </div>
                <div className="text-[11px] text-[#647DA6] font-mono-tabular mt-0.5">
                  {r.userCount} user · {r.permissions.length} izin
                </div>
              </button>
            );
          })}
        </aside>

        {/* Kanan: Matriks izin */}
        <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Izin
                  </th>
                  {draftRoles.map((r) => (
                    <th
                      key={r.id}
                      className={`px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-center whitespace-nowrap ${
                        r.id === selectedRoleId
                          ? 'text-[#1D4ED8] bg-[#EFF6FF]'
                          : 'text-[#647DA6]'
                      }`}
                    >
                      {r.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4FC] text-xs">
                {ALL_PERMISSION_KEYS.map((perm) => (
                  <tr key={perm} className="hover:bg-[#F8FBFF]">
                    <td className="px-4 py-2.5 font-mono-tabular text-[12px] font-semibold text-[#0B1F4B]">
                      {perm}
                    </td>
                    {draftRoles.map((r) => {
                      const checked = r.permissions.includes(perm);
                      const isColHighlighted = r.id === selectedRoleId;
                      return (
                        <td
                          key={r.id}
                          className={`px-3 py-2.5 text-center ${
                            isColHighlighted ? 'bg-[#F8FBFF]' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => togglePermission(r.id, perm)}
                            aria-label={`${r.name} ${perm}`}
                            className={`inline-flex items-center justify-center w-5 h-5 rounded border transition-colors ${
                              checked
                                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                : 'bg-white border-[#CBD5E1] text-transparent hover:border-[#93B8F3]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 flex items-start gap-2.5 text-xs text-[#B45309]">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.8} />
        <span>
          Anti-escalation: tidak bisa memberi izin yang tidak dimiliki; owner terakhir tidak bisa diubah; aksi sensitif wajib alasan dan masuk audit.
        </span>
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 bg-[#091D4A]/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-white border border-[#E0E9F6] rounded-2xl w-full max-w-md p-5 shadow-[0_6px_20px_rgba(12,34,88,0.14)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">Tambah peran</h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="w-8 h-8 rounded-lg border border-[#DCE7F5] text-[#344B73] flex items-center justify-center"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
            <div>
              <FieldLabel>Nama peran</FieldLabel>
              <input
                type="text"
                required
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                placeholder="Mis. Supervisor Lapangan"
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Salin izin dari</FieldLabel>
              <select
                value={copyFromId}
                onChange={(e) => setCopyFromId(e.target.value)}
                className={inputClass}
              >
                {draftRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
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
   PROMPT 15 — PENGATURAN LAPORAN
========================================================= */
interface PengaturanLaporanViewProps {
  settings: ReportSettingsState;
  onSave: (next: ReportSettingsState) => void;
  onToast: (msg: string) => void;
}

export const PengaturanLaporanView: React.FC<PengaturanLaporanViewProps> = ({
  settings,
  onSave,
  onToast,
}) => {
  const [draft, setDraft] = React.useState<ReportSettingsState>(settings);
  const [emailInput, setEmailInput] = React.useState('');

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const toggleComp = (key: keyof ReportSettingsState['components']) => {
    setDraft((prev) => ({
      ...prev,
      components: {
        ...prev.components,
        [key]: !prev.components[key],
      },
    }));
  };

  const addRecipient = () => {
    const clean = emailInput.trim();
    if (!clean || !clean.includes('@')) return;
    if (!draft.recipients.includes(clean)) {
      setDraft({ ...draft, recipients: [...draft.recipients, clean] });
    }
    setEmailInput('');
  };

  const activeComponentsList = [
    draft.components.revenueSummary && 'Ringkasan pendapatan',
    draft.components.occupancy && 'Okupansi',
    draft.components.perKavling && 'Per kavling',
    draft.components.perPackage && 'Per paket',
    draft.components.bookingSource && 'Sumber booking',
    draft.components.refundList && 'Daftar refund',
    draft.components.guestList && 'Daftar tamu',
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#647DA6]">
            Lembayung Pinus / Pengaturan / Pengaturan Laporan
          </p>
          <h1 className="text-[26px] font-extrabold text-[#0B1F4B] tracking-[-0.03em] mt-1">
            Pengaturan Laporan
          </h1>
          <p className="text-sm text-[#344B73] mt-0.5">
            Kop laporan, periode, komponen, dan jadwal kirim.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onSave(draft);
            onToast('Pengaturan laporan disimpan.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] h-9 self-start sm:self-auto"
        >
          Simpan perubahan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 items-start">
        <div className="space-y-5">
          {/* Kop laporan */}
          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
            <h2 className="text-base font-bold text-[#0B1F4B]">Kop laporan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Nama usaha</FieldLabel>
                <input
                  type="text"
                  value={draft.companyName}
                  onChange={(e) =>
                    setDraft({ ...draft, companyName: e.target.value })
                  }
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
              <div className="sm:col-span-2">
                <FieldLabel>Alamat</FieldLabel>
                <input
                  type="text"
                  value={draft.address}
                  onChange={(e) =>
                    setDraft({ ...draft, address: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel>Catatan kaki</FieldLabel>
                <input
                  type="text"
                  value={draft.footerNote}
                  onChange={(e) =>
                    setDraft({ ...draft, footerNote: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Periode & jadwal */}
          <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Periode &amp; jadwal
              </h2>
              <button
                type="button"
                onClick={() =>
                  setDraft({ ...draft, autoSend: !draft.autoSend })
                }
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                  draft.autoSend
                    ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                    : 'bg-[#F4F8FE] text-[#475569] border-[#DCE7F5]'
                }`}
              >
                Kirim otomatis: {draft.autoSend ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div>
                <FieldLabel>Periode default</FieldLabel>
                <select
                  value={draft.defaultPeriod}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      defaultPeriod: e.target.value as ReportSettingsState['defaultPeriod'],
                    })
                  }
                  className={inputClass}
                >
                  <option value="Harian">Harian</option>
                  <option value="Mingguan">Mingguan</option>
                  <option value="Bulanan">Bulanan</option>
                </select>
              </div>
              <div>
                <FieldLabel>Tanggal mulai</FieldLabel>
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={draft.startDay}
                  onChange={(e) =>
                    setDraft({ ...draft, startDay: Number(e.target.value) || 1 })
                  }
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div>
                <FieldLabel>Jam kirim</FieldLabel>
                <input
                  type="time"
                  value={draft.sendTime}
                  onChange={(e) =>
                    setDraft({ ...draft, sendTime: e.target.value })
                  }
                  className={`${inputClass} font-mono-tabular`}
                />
              </div>
              <div>
                <FieldLabel>Zona waktu</FieldLabel>
                <input
                  type="text"
                  value={draft.timezone}
                  onChange={(e) =>
                    setDraft({ ...draft, timezone: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <FieldLabel>Penerima email</FieldLabel>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {draft.recipients.map((email) => (
                  <span
                    key={email}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFF6FF] border border-[#C7DDFC] text-xs font-mono-tabular text-[#1D4ED8]"
                  >
                    <span>{email}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          recipients: draft.recipients.filter((r) => r !== email),
                        })
                      }
                      className="hover:text-[#B91C1C]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Tambah email penerima..."
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={addRecipient}
                  className="px-3 rounded-lg text-xs font-semibold bg-white border border-[#DCE7F5] text-[#344B73] hover:border-[#93B8F3] hover:text-[#1D4ED8]"
                >
                  Tambah
                </button>
              </div>
            </div>
          </section>

          {/* Komponen laporan & Format */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Komponen laporan
              </h2>
              <div className="space-y-2 text-xs font-semibold text-[#0B1F4B]">
                {(
                  [
                    ['revenueSummary', 'Ringkasan pendapatan'],
                    ['occupancy', 'Okupansi'],
                    ['perKavling', 'Per kavling'],
                    ['perPackage', 'Per paket'],
                    ['bookingSource', 'Sumber booking'],
                    ['refundList', 'Daftar refund'],
                    ['guestList', 'Daftar tamu'],
                  ] as [keyof ReportSettingsState['components'], string][]
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.components[key]}
                      onChange={() => toggleComp(key)}
                      className="rounded border-[#DCE7F5]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-3">
              <h2 className="text-base font-bold text-[#0B1F4B]">Format</h2>
              <div className="space-y-2.5 text-xs font-semibold text-[#0B1F4B]">
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] cursor-pointer">
                  <span>PDF (dokumen siap cetak)</span>
                  <input
                    type="checkbox"
                    checked={draft.formatPdf}
                    onChange={(e) =>
                      setDraft({ ...draft, formatPdf: e.target.checked })
                    }
                  />
                </label>
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#F4F8FD] border border-[#E0E9F6] cursor-pointer">
                  <span>CSV (spreadsheet)</span>
                  <input
                    type="checkbox"
                    checked={draft.formatCsv}
                    onChange={(e) =>
                      setDraft({ ...draft, formatCsv: e.target.checked })
                    }
                  />
                </label>
              </div>
            </section>
          </div>

          {/* Tabel Jadwal laporan */}
          <section className="bg-white border border-[#E0E9F6] rounded-2xl shadow-[0_2px_10px_rgba(12,34,88,0.04)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#EEF4FC]">
              <h2 className="text-base font-bold text-[#0B1F4B]">
                Jadwal laporan
              </h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F8FD] border-b border-[#E0E9F6]">
                  <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Jadwal
                  </th>
                  <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Periode
                  </th>
                  <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Jam
                  </th>
                  <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Penerima
                  </th>
                  <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="text-[13px]">
                <tr>
                  <td className="px-4 py-3 font-semibold text-[#0B1F4B]">
                    Laporan {draft.defaultPeriod.toLowerCase()}
                  </td>
                  <td className="px-4 py-3 font-mono-tabular text-[#344B73]">
                    Tanggal {draft.startDay}
                  </td>
                  <td className="px-4 py-3 font-mono-tabular text-[#344B73]">
                    {draft.sendTime}
                  </td>
                  <td className="px-4 py-3 font-mono-tabular text-[#344B73]">
                    {draft.recipients.length} penerima
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        draft.autoSend
                          ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                          : 'bg-[#F4F8FE] text-[#475569] border border-[#DCE7F5]'
                      }`}
                    >
                      {draft.autoSend ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>

        {/* Pratinjau Kop */}
        <aside className="bg-white border border-[#E0E9F6] rounded-2xl p-5 shadow-[0_2px_10px_rgba(12,34,88,0.04)] space-y-4 lg:sticky lg:top-[84px]">
          <h2 className="text-base font-bold text-[#0B1F4B]">Pratinjau kop</h2>
          <div className="rounded-xl border border-[#DCE7F5] bg-[#F8FBFF] p-4 space-y-3">
            <div className="flex items-start gap-3 pb-3 border-b border-[#DCE7F5]">
              <span className="w-9 h-9 rounded-lg bg-[#059669] text-white flex items-center justify-center shrink-0">
                <TreePine className="w-5 h-5" strokeWidth={1.8} />
              </span>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F4B]">
                  {draft.companyName} — Laporan Pendapatan
                </div>
                <div className="text-[11px] text-[#647DA6] mt-0.5">
                  1–16 Juni 2026
                </div>
                <div className="text-[11px] text-[#344B73] mt-1">
                  {draft.address} · {draft.phone}
                </div>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#647DA6] mb-1.5">
                Komponen aktif ({activeComponentsList.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeComponentsList.map((label) => (
                  <span
                    key={label}
                    className="px-2 py-0.5 rounded-md bg-white border border-[#DCE7F5] text-[11px] font-medium text-[#0B1F4B]"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#DCE7F5] text-[11px] text-[#647DA6] flex items-center justify-between">
              <span>{draft.footerNote}</span>
              <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                {[draft.formatPdf && 'PDF', draft.formatCsv && 'CSV']
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
