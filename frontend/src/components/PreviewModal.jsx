import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { formatShortDateTime } from '../utils/dateUtils';

const isImage = (mime = '') => mime.startsWith('image/');

const PreviewModal = ({ file, open, onClose }) => {
  if (!open || !file) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70">
      <div className="relative flex h-[80vh] w-[90vw] max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-400">
              File preview (read‑only)
            </div>
            <div className="mt-0.5 max-w-md truncate text-sm font-semibold text-slate-900">
              {file.originalName || file.filename}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Uploaded {formatShortDateTime(file.createdAt)}
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden bg-slate-50 p-4">
          <div className="flex h-full items-center justify-center rounded-xl bg-slate-900/5 p-2">
            {isImage(file.mimeType) ? (
              <img
                src={file.url}
                alt={file.originalName}
                className="max-h-full max-w-full rounded-lg object-contain shadow-sm"
              />
            ) : (
              <iframe
                src={file.url}
                title={file.originalName}
                className="h-full w-full rounded-lg border border-slate-300 bg-white"
              />
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 px-5 py-2 text-[11px] text-slate-500">
          Downloads are disabled in this preview. Use the separate download
          action if you need a local copy.
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;