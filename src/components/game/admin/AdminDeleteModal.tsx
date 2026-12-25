import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { ChunkyButton } from '../../ui';

interface AdminDeleteModalProps {
  title: string;
  targetName: string;
  cascadeNotice: string;
  busy?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const AdminDeleteModal: React.FC<AdminDeleteModalProps> = ({
  title,
  targetName,
  cascadeNotice,
  busy = false,
  error = null,
  onConfirm,
  onCancel,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-delete-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1d2433]/65 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#1d2433]/15 bg-[#fbf4e4] p-6 shadow-[0_16px_36px_-16px_rgba(29,36,51,0.40)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl border border-[#1d2433]/15 bg-[#e2552d]/15 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[#e2552d]" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="admin-delete-title"
                className="font-display font-extrabold text-xl text-[#1d2433]"
              >
                {title}
              </h3>
              <p className="text-xs font-bold text-[#1d2433]/70">
                Permanent deletion confirmation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close confirmation dialog"
            className="w-8 h-8 rounded-xl border border-[#1d2433]/15 bg-white hover:bg-[#f2e8cf] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-[#1d2433]" />
          </button>
        </div>

        <div className="rounded-2xl border-2 border-[#1d2433]/20 bg-white/80 p-3.5 space-y-2">
          <p className="text-sm font-extrabold text-[#1d2433] break-words">
            Target: {targetName}
          </p>
          <p className="text-xs font-semibold text-[#b23a18] leading-relaxed">
            {cascadeNotice}
          </p>
        </div>

        {error && (
          <p role="alert" className="text-xs font-extrabold text-[#e2552d]">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-1">
          <ChunkyButton variant="cream" size="sm" onClick={onCancel} disabled={busy}>
            Cancel
          </ChunkyButton>
          <ChunkyButton
            variant="orange"
            size="sm"
            onClick={onConfirm}
            disabled={busy}
            icon={<Trash2 className="w-4 h-4" />}
          >
            {busy ? 'Deleting...' : 'Delete Permanently'}
          </ChunkyButton>
        </div>
      </div>
    </div>
  );
};
