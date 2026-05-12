import React from 'react';

const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return '-';
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) return '0 B';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(1)} ${sizes[i]}`;
};

const FileList = ({ files, isAdmin = false, onPreview, onShare }) => {
  if (!files || files.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
        No files yet.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full border-collapse text-left text-xs text-slate-700">
        <thead className="bg-white text-[11px] uppercase tracking-wide text-slate-500">
          <tr>
            {isAdmin && <th className="px-4 py-3 font-medium">User</th>}
            <th className="px-4 py-3 font-medium">File</th>
            <th className="px-4 py-3 font-medium">Description</th>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Time</th>
            <th className="px-4 py-3 font-medium">Size</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file, idx) => {
            const created = file.createdAt ? new Date(file.createdAt) : null;
            const dateStr = created ? created.toLocaleDateString() : '-';
            const timeStr = created
              ? created.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : '-';

            return (
              <tr
                key={file.id}
                className="border-t border-slate-100 bg-white"
              >
                {isAdmin && (
                  <td className="px-4 py-3 align-top">
                    <div className="text-xs font-semibold text-slate-900">
                      {file.userName || file.user?.name || 'Unknown'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {file.userEmail || file.user?.email}
                    </div>
                  </td>
                )}

                <td className="px-4 py-3 align-top">
                  <div className="max-w-[220px] truncate text-xs font-medium text-slate-900">
                    {file.originalName || file.filename || 'File'}
                  </div>
                  {file.mimeType && (
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {file.mimeType}
                    </div>
                  )}
                </td>

                <td className="px-4 py-3 align-top">
                  <div className="max-w-xs truncate text-xs text-slate-700">
                    {file.description || '—'}
                  </div>
                </td>

                <td className="px-4 py-3 align-top text-xs text-slate-700">
                  {dateStr}
                </td>

                <td className="px-4 py-3 align-top text-xs text-slate-700">
                  {timeStr}
                </td>

                <td className="px-4 py-3 align-top text-xs text-slate-700">
                  {formatBytes(file.size)}
                </td>

                <td className="px-4 py-3 align-top">
                  <div className="flex justify-end gap-2">
                    {onPreview && (
                      <button
                        type="button"
                        onClick={() => onPreview(file)}
                        className="rounded-full border border-slate-300 bg-white px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50"
                      >
                        Preview
                      </button>
                    )}

                    {onShare && (
                      <button
                        type="button"
                        onClick={() => onShare(file)}
                        className="rounded-full border border-slate-300 bg-white px-3 py-1 text-[11px] text-slate-700 hover:bg-slate-50"
                      >
                        Share
                      </button>
                    )}

                    {(file.downloadUrl || file.url) && (
                      <a
                        href={file.downloadUrl || file.url}
                        className="rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700"
                        download
                      >
                        Download
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default FileList;