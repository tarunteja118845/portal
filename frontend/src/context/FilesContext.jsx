import React, { createContext, useContext, useState, useEffect } from 'react';

const FilesContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

// DEMO USER – same as used in FileUpload
const DEMO_USER = {
  id: 'demo-user-1',
  name: 'John Doe',
  email: 'john.doe@example.com',
};

// Map Django EmployeeFile → your frontend shape
function mapBackendToFrontend(backendFile) {
  const statusMap = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  };

  const status = statusMap[backendFile.status] || 'pending';

  // backend "file" is usually "/media/employee_files/..."
  const filePath = backendFile.file || '';
  const fileUrl =
    filePath.startsWith('http') ? filePath : `${API_URL}${filePath}`;

  return {
    id: backendFile.id, // use DB id
    userId: DEMO_USER.id,
    userName: backendFile.employee_name,
    userEmail: backendFile.employee_email,
    originalName: backendFile.title,
    description: backendFile.description || '',
    createdAt: backendFile.uploaded_at,
    mimeType: '', // not available yet
    size: null,   // not available yet
    url: fileUrl,
    downloadUrl: fileUrl,
    status,
    adminNote: '', // can be wired later
    reviewedAt: null,
    shared: false,
  };
}

export const FilesProvider = ({ children }) => {
  const [files, setFiles] = useState([]);

  // Load files for demo user from backend on mount
  useEffect(() => {
    async function loadFiles() {
      try {
        const res = await fetch(`${API_URL}/api/files/`);
        if (!res.ok) {
          console.error('Failed to fetch files from backend', res.status);
          return;
        }
        const data = await res.json();

        // Keep only files for our demo user's email
        const userFilesFromBackend = data
          .filter((f) => f.employee_email === DEMO_USER.email)
          .map(mapBackendToFrontend);

        setFiles(userFilesFromBackend);
      } catch (err) {
        console.error('Error loading files from backend:', err);
      }
    }

    loadFiles();
  }, []);

  // When a new file is uploaded in this session
  const addFile = ({ file, description }) => {
    const url = URL.createObjectURL(file);

    const newFile = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`,
      userId: DEMO_USER.id,
      userName: DEMO_USER.name,
      userEmail: DEMO_USER.email,
      originalName: file.name,
      description: description || '',
      createdAt: new Date().toISOString(),
      mimeType: file.type,
      size: file.size,
      url,
      downloadUrl: url,
      status: 'pending', // pending | reviewing | approved | rejected
      adminNote: '',
      reviewedAt: null,
      shared: false,
    };

    setFiles((prev) => [newFile, ...prev]);
  };

  const updateFileStatus = (id, status, adminNote = '') => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              status,
              adminNote,
              reviewedAt: new Date().toISOString(),
            }
          : f
      )
    );
  };

  const toggleShared = (id, value) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, shared: value } : f))
    );
  };

  const value = { files, addFile, updateFileStatus, toggleShared };

  return (
    <FilesContext.Provider value={value}>{children}</FilesContext.Provider>
  );
};

export const useFiles = () => useContext(FilesContext);