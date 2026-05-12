import React, { useState, useRef } from 'react';
import { ArrowUpTrayIcon } from '@heroicons/react/24/outline';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

// DEMO USER – used for backend fields for now
const DEMO_USER = {
  id: 'demo-user-1',
  name: 'John Doe',
  email: 'john.doe@example.com',
};

// Helper that actually sends the request to Django
async function uploadFileToBackend(file, description) {
  const formData = new FormData();

  // Use demo user info for now
  formData.append('employee_name', DEMO_USER.name);
  formData.append('employee_email', DEMO_USER.email);

  formData.append('title', file.name);
  formData.append('description', description || '');
  formData.append('file', file); // the actual file

  const res = await fetch(`${API_URL}/api/files/`, {
    method: 'POST',
    // IMPORTANT: do NOT set Content-Type here.
    // Browser sets "multipart/form-data; boundary=..."
    body: formData,
  });

  if (!res.ok) {
    let errorPayload = null;
    try {
      errorPayload = await res.json();
    } catch (_) {}
    console.error('Upload error payload:', errorPayload);
    throw new Error(
      errorPayload?.detail || 'Failed to upload file. Server returned an error.'
    );
  }

  return res.json(); // not used yet, but available
}

const FileUpload = ({ onUpload }) => {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFileChange = (e) => {
    setFile(e.target.files?.[0] || null);
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please choose or drop a file to upload.');
      return;
    }

    try {
      setUploading(true);

      // 1) Upload file to Django backend
      await uploadFileToBackend(file, description);

      // 2) Keep existing UI behaviour: notify parent with the original File
      if (onUpload) {
        const maybePromise = onUpload(file, description);
        if (maybePromise instanceof Promise) {
          await maybePromise;
        }
      }

      // 3) Reset UI
      setFile(null);
      setDescription('');
      if (inputRef.current) inputRef.current.value = '';
      if (e.target?.reset) e.target.reset();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="mb-3">
        <h2 className="text-lg font-bold text-slate-900">
          Add to your workspace
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Upload files you&apos;re working on. You can drag them here or use the button below.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
          className={
            'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition ' +
            (isDragging
              ? 'border-indigo-500 bg-white'
              : 'border-slate-300 bg-white hover:border-indigo-500')
          }
        >
          <ArrowUpTrayIcon className="h-6 w-6 text-slate-500" />
          <div className="text-sm font-semibold text-slate-800">
            Drag &amp; drop files here
          </div>
          <div className="text-xs text-slate-500">
            or click to browse from your device
          </div>
          {file && (
            <div className="mt-2 max-w-[260px] truncate text-xs text-slate-600">
              Selected: {file.name}
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            Notes (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            placeholder="Short note about this file..."
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600">
            You can share your work later from the list using the &quot;Share&quot; action.
          </span>
          <button
            type="submit"
            disabled={uploading}
            className="rounded-full bg-slate-900 px-5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default FileUpload;