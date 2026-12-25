import React, { useMemo, useState } from 'react';
import { Check, Edit3, Lock, Plus, Search, Shield, Trash2, Users, X } from 'lucide-react';
import {
  createAdminUserApi,
  deleteAdminUserApi,
  updateAdminUserApi,
  type AdminUserDTO,
} from '../../../utils/adminApi';
import { ChunkyButton, PaperCard } from '../../ui';
import { AdminDeleteModal } from './AdminDeleteModal';

interface AdminUsersTabProps {
  users: AdminUserDTO[];
  currentUserId: number;
  onRefresh: () => Promise<void>;
  onToast: (title: string, message: string, tone: 'jungle' | 'teal' | 'gold' | 'sunset') => void;
}

interface CreateUserFormState {
  username: string;
  email: string;
  displayName: string;
  password: string;
  role: 'user' | 'admin';
}

const EMPTY_CREATE_FORM: CreateUserFormState = {
  username: '',
  email: '',
  displayName: '',
  password: '',
  role: 'user',
};

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  users,
  currentUserId,
  onRefresh,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');

  // Create form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState<CreateUserFormState>(EMPTY_CREATE_FORM);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Edit user form
  const [editingUser, setEditingUser] = useState<AdminUserDTO | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editRole, setEditRole] = useState<'user' | 'admin'>('user');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [busyUserId, setBusyUserId] = useState<number | null>(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<AdminUserDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const roleOk = roleFilter === 'all' || u.role === roleFilter;
      const qOk =
        !q ||
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return roleOk && qOk;
    });
  }, [roleFilter, searchQuery, users]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (!/^[a-zA-Z0-9_-]{3,24}$/.test(createForm.username.trim())) {
      setCreateError(
        'Username must be 3–24 characters using letters, numbers, underscores, or hyphens.'
      );
      return;
    }
    if (!createForm.email.trim().includes('@')) {
      setCreateError('Please enter a valid email address.');
      return;
    }
    if (
      createForm.password.length < 8 ||
      !/[A-Za-z]/.test(createForm.password) ||
      !/[0-9]/.test(createForm.password)
    ) {
      setCreateError(
        'Password must be at least 8 characters and include at least one letter and one number.'
      );
      return;
    }

    setCreating(true);
    try {
      const created = await createAdminUserApi({
        username: createForm.username.trim(),
        email: createForm.email.trim(),
        displayName: createForm.displayName.trim() || undefined,
        password: createForm.password,
        role: createForm.role,
      });
      setShowCreateForm(false);
      setCreateForm(EMPTY_CREATE_FORM);
      await onRefresh();
      onToast(
        'User Created',
        `Account @${created.username} (${created.role}) created.`,
        'jungle'
      );
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create user.');
    } finally {
      setCreating(false);
    }
  };

  const handleQuickRoleChange = async (
    target: AdminUserDTO,
    nextRole: 'user' | 'admin'
  ) => {
    if (target.id === currentUserId || target.role === nextRole) return;
    setBusyUserId(target.id);
    try {
      await updateAdminUserApi(target.id, { role: nextRole });
      await onRefresh();
      onToast(
        'Role Updated',
        `@${target.username} is now ${nextRole === 'admin' ? 'an Admin' : 'a Player'}.`,
        'teal'
      );
    } catch (err) {
      onToast(
        'Role Update Blocked',
        err instanceof Error ? err.message : 'Unable to update role.',
        'sunset'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const openEditUser = (u: AdminUserDTO) => {
    if (u.id === currentUserId) return;
    setEditingUser(u);
    setEditDisplayName(u.displayName);
    setEditRole(u.role);
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditError(null);

    if (editDisplayName.trim().length < 2 || editDisplayName.trim().length > 40) {
      setEditError('Display name must be between 2 and 40 characters.');
      return;
    }

    setSavingEdit(true);
    try {
      await updateAdminUserApi(editingUser.id, {
        displayName: editDisplayName.trim(),
        role: editRole,
      });
      const uname = editingUser.username;
      setEditingUser(null);
      await onRefresh();
      onToast('User Updated', `@${uname} account updated.`, 'jungle');
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to update user.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminUserApi(deleteTarget.id);
      const uname = deleteTarget.username;
      setDeleteTarget(null);
      await onRefresh();
      onToast('User Deleted', `@${uname} and all linked explorer data were deleted.`, 'teal');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete user.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PaperCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-4 h-4 text-[#1d2433]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search username, email, name..."
                aria-label="Search users"
                className="w-full rounded-xl border border-[#1d2433]/15 bg-white pl-9 pr-3 py-1.5 text-sm font-bold text-[#1d2433]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | 'user' | 'admin')}
              aria-label="Filter by role"
              className="rounded-xl border border-[#1d2433]/15 bg-white px-3 py-1.5 text-sm font-bold text-[#1d2433]"
            >
              <option value="all">All Roles</option>
              <option value="user">Players (user)</option>
              <option value="admin">Admins (admin)</option>
            </select>
          </div>

          <ChunkyButton
            size="sm"
            variant="orange"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setCreateError(null);
              setCreateForm(EMPTY_CREATE_FORM);
              setShowCreateForm(true);
            }}
          >
            Create User
          </ChunkyButton>
        </div>
      </PaperCard>

      {showCreateForm && (
        <PaperCard awningVariant="jungle" awningLabel="New Explorer or Admin Account">
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                Create Account
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                aria-label="Close create user form"
                className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Username</span>
                <input
                  type="text"
                  maxLength={24}
                  value={createForm.username}
                  onChange={(e) =>
                    setCreateForm((f) => ({ ...f, username: e.target.value }))
                  }
                  placeholder="e.g. farah_my"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Email</span>
                <input
                  type="email"
                  maxLength={120}
                  value={createForm.email}
                  onChange={(e) =>
                    setCreateForm((f) => ({ ...f, email: e.target.value }))
                  }
                  placeholder="explorer@wanderquest.my"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Display Name (Optional)
                </span>
                <input
                  type="text"
                  maxLength={40}
                  value={createForm.displayName}
                  onChange={(e) =>
                    setCreateForm((f) => ({ ...f, displayName: e.target.value }))
                  }
                  placeholder="Farah Explorer"
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block md:col-span-2">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Temporary Password (min 8 chars, letters + numbers)
                </span>
                <input
                  type="password"
                  maxLength={128}
                  value={createForm.password}
                  onChange={(e) =>
                    setCreateForm((f) => ({ ...f, password: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Role</span>
                <select
                  value={createForm.role}
                  onChange={(e) =>
                    setCreateForm((f) => ({
                      ...f,
                      role: e.target.value as 'user' | 'admin',
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                >
                  <option value="user">Player (user)</option>
                  <option value="admin">Admin (admin)</option>
                </select>
              </label>
            </div>

            {createError && (
              <p role="alert" className="text-xs font-extrabold text-[#e2552d]">
                {createError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <ChunkyButton
                variant="cream"
                size="sm"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </ChunkyButton>
              <ChunkyButton
                type="submit"
                variant="jungle"
                size="sm"
                disabled={creating}
                icon={<Check className="w-4 h-4" />}
              >
                {creating ? 'Creating...' : 'Create User'}
              </ChunkyButton>
            </div>
          </form>
        </PaperCard>
      )}

      {editingUser && (
        <PaperCard
          awningVariant="teal"
          awningLabel={`Edit Account · @${editingUser.username}`}
        >
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-xl text-[#1d2433]">
                Update User Details &amp; Role
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label="Close edit user form"
                className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e8a317] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">
                  Display Name
                </span>
                <input
                  type="text"
                  maxLength={40}
                  value={editDisplayName}
                  onChange={(e) => setEditDisplayName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-extrabold text-[#1d2433]/80">Role</span>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as 'user' | 'admin')}
                  className="mt-1 w-full rounded-xl border border-[#1d2433]/15 bg-white px-3 py-2 text-sm font-bold text-[#1d2433]"
                >
                  <option value="user">Player (user)</option>
                  <option value="admin">Admin (admin)</option>
                </select>
              </label>
            </div>

            {editError && (
              <p role="alert" className="text-xs font-extrabold text-[#e2552d]">
                {editError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <ChunkyButton
                variant="cream"
                size="sm"
                onClick={() => setEditingUser(null)}
              >
                Cancel
              </ChunkyButton>
              <ChunkyButton
                type="submit"
                variant="jungle"
                size="sm"
                disabled={savingEdit}
                icon={<Check className="w-4 h-4" />}
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </ChunkyButton>
            </div>
          </form>
        </PaperCard>
      )}

      <PaperCard>
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <Users className="w-8 h-8 text-[#0f7c8c] mx-auto" />
            <p className="font-display font-bold text-lg text-[#1d2433]">
              No users match your filter
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1d2433]/15 text-xs font-extrabold text-[#1d2433]/65">
                  <th className="py-2.5 px-3">Account</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3 text-right">Level / XP</th>
                  <th className="py-2.5 px-3 text-right">Points</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2433]/10 text-sm">
                {filtered.map((u) => {
                  const isSelf = u.id === currentUserId;
                  return (
                    <tr key={u.id} className="hover:bg-[#fff9ec]/60">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-extrabold text-[#1d2433]">
                            {u.displayName}
                          </span>
                          {isSelf && (
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0f7c8c]">
                              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#1d2433]/65">
                          @{u.username} · {u.email}
                        </p>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <select
                          aria-label={`Role for ${u.username}`}
                          value={u.role}
                          disabled={isSelf || busyUserId === u.id}
                          title={
                            isSelf
                              ? 'You cannot change your own role'
                              : 'Change account role'
                          }
                          onChange={(e) =>
                            void handleQuickRoleChange(
                              u,
                              e.target.value as 'user' | 'admin'
                            )
                          }
                          className="rounded-xl border border-[#1d2433]/15 bg-white px-2.5 py-1 text-xs font-extrabold text-[#1d2433] disabled:opacity-55 disabled:cursor-not-allowed"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>

                      <td className="py-3 px-3 text-right text-xs font-bold tabular-nums whitespace-nowrap">
                        Lv.{u.level} · {u.xp} XP
                      </td>

                      <td className="py-3 px-3 text-right font-display font-extrabold tabular-nums">
                        {u.totalPoints}
                      </td>

                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {isSelf ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1d2433]/55">
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            Protected
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              title="Edit user"
                              aria-label={`Edit ${u.username}`}
                              onClick={() => openEditUser(u)}
                              className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#8fd3f4]/40 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Delete user"
                              aria-label={`Delete ${u.username}`}
                              onClick={() => {
                                setDeleteError(null);
                                setDeleteTarget(u);
                              }}
                              className="p-2 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] hover:bg-[#e2552d]/20 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-[#e2552d]" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </PaperCard>

      {deleteTarget && (
        <AdminDeleteModal
          title="Delete User Account?"
          targetName={`${deleteTarget.displayName} (@${deleteTarget.username})`}
          cascadeNotice="Deleting this account will permanently delete their active sessions, challenge attempts, passport stamps, earned badges, hotspot finds, and Makan Match scores."
          busy={deleting}
          error={deleteError}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};
