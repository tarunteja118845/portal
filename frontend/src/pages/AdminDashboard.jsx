import React, { useMemo, useState } from 'react';
import {
  FunnelIcon,
  DocumentTextIcon,
  ServerStackIcon,
  UsersIcon,
  ClockIcon,
  PlusCircleIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ShieldCheckIcon,
  XCircleIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { useFiles } from '../context/FilesContext';
import { useTasks } from '../context/TasksContext';
import FileList from '../components/FileList';
import PreviewModal from '../components/PreviewModal';
import ShareModal from '../components/ShareModal';
import ReviewModal from '../components/ReviewModal';
import StatusBadge from '../components/StatusBadge';
import { isSameDay, isWithinDays } from '../utils/dateUtils';

const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) return '0 B';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
};

const getType = (name = '') => {
  const ext = name.split('.').pop()?.toLowerCase();
  if (!ext) return 'other';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
  if (['pdf'].includes(ext)) return 'pdf';
  if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext)) return 'doc';
  return 'other';
};

const taskStatusConfig = {
  pending: {
    label: 'Pending',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    dot: 'bg-amber-400',
  },
  in_progress: {
    label: 'In Progress',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    dot: 'bg-blue-400',
  },
  done: {
    label: 'Done',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-400',
  },
};

const StatCard = ({ icon: Icon, label, value, sub, gradient }) => (
  <div
    className={`relative overflow-hidden rounded-2xl p-5 shadow-sm border border-white/20 ${gradient}`}
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-widest text-white/70">
          {label}
        </p>
        <p className="mt-2 text-2xl font-bold text-white">{value}</p>
        {sub && <p className="mt-1 text-[11px] text-white/60">{sub}</p>}
      </div>
      <div className="rounded-xl bg-white/10 p-2.5">
        <Icon className="h-5 w-5 text-white/80" />
      </div>
    </div>
    <div className="pointer-events-none absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
  </div>
);

// ── Pending review row ──────────────────────────────────────────────────────
const PendingRow = ({ file, onReview }) => (
  <li className="flex items-center justify-between gap-4 rounded-xl border border-amber-100 bg-amber-50/60 px-4 py-3 hover:bg-amber-50 hover:shadow-sm transition-all">
    <div className="flex items-center gap-3 min-w-0">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100">
        <DocumentTextIcon className="h-4 w-4 text-amber-600" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-800">
          {file.originalName}
        </p>
        <p className="text-[11px] text-slate-500">
          {file.userName} · {file.userEmail}
        </p>
      </div>
    </div>
    <div className="flex flex-shrink-0 items-center gap-2">
      <StatusBadge status={file.status} size="sm" />
      <button
        onClick={() => onReview(file)}
        className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700 active:scale-95 transition-all"
      >
        <EyeIcon className="h-3 w-3" />
        Review
      </button>
    </div>
  </li>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const { files, updateFileStatus } = useFiles();
  const { tasks, addTask, updateTaskStatus } = useTasks();

  const [range, setRange] = useState('30d');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [search, setSearch] = useState('');

  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [reviewFile, setReviewFile] = useState(null);

  const [taskFormOpen, setTaskFormOpen] = useState(true);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedToEmail: '',
  });

  // Active section tab
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'all' | 'tasks'

  const handleTaskChange = (e) =>
    setTaskForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim() || !taskForm.assignedToEmail.trim()) return;
    addTask({
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      assignedToEmail: taskForm.assignedToEmail.trim(),
      assignedToName: taskForm.assignedToEmail.trim(),
    });
    setTaskForm({ title: '', description: '', assignedToEmail: '' });
  };

  const stats = useMemo(() => {
    const totalFiles = files.length;
    const totalSize = files.reduce((sum, f) => sum + (f.size || 0), 0);
    const employees = new Set(
      files.map((f) => f.userEmail || f.user?.email || f.userId)
    );
    const pending = files.filter((f) => f.status === 'pending').length;
    const approved = files.filter((f) => f.status === 'approved').length;
    const rejected = files.filter((f) => f.status === 'rejected').length;
    const reviewing = files.filter((f) => f.status === 'reviewing').length;
    const todayCount = files.filter((f) => isSameDay(f.createdAt)).length;

    return {
      totalFiles,
      totalSize,
      employeeCount: employees.size,
      pending,
      approved,
      rejected,
      reviewing,
      todayCount,
    };
  }, [files]);

  // Pending / reviewing files — need attention
  const needsAttention = useMemo(
    () =>
      files
        .filter((f) => f.status === 'pending' || f.status === 'reviewing')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [files]
  );

  const filteredFiles = useMemo(() => {
    let list = [...files];

    if (range === 'today') list = list.filter((f) => isSameDay(f.createdAt));
    else if (range === '7d') list = list.filter((f) => isWithinDays(f.createdAt, 7));
    else if (range === '30d') list = list.filter((f) => isWithinDays(f.createdAt, 30));

    if (typeFilter !== 'all')
      list = list.filter((f) => getType(f.originalName) === typeFilter);

    if (statusFilter !== 'all')
      list = list.filter((f) => f.status === statusFilter);

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((f) => {
        const name = (f.userName || f.user?.name || '').toLowerCase();
        const email = (f.userEmail || f.user?.email || '').toLowerCase();
        const fileName = (f.originalName || '').toLowerCase();
        const desc = (f.description || '').toLowerCase();
        return (
          name.includes(q) ||
          email.includes(q) ||
          fileName.includes(q) ||
          desc.includes(q)
        );
      });
    }

    list.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'name') return (a.originalName || '').localeCompare(b.originalName || '');
      if (sortBy === 'size') return (b.size || 0) - (a.size || 0);
      return 0;
    });

    return list;
  }, [files, range, typeFilter, statusFilter, sortBy, search]);

  const tabs = [
    {
      id: 'pending',
      label: 'Needs review',
      icon: ClockIcon,
      badge: needsAttention.length,
      badgeColor: 'bg-amber-500',
    },
    {
      id: 'all',
      label: 'All files',
      icon: DocumentTextIcon,
      badge: files.length,
      badgeColor: 'bg-indigo-500',
    },
    {
      id: 'tasks',
      label: 'Task manager',
      icon: CheckCircleIcon,
      badge: tasks.length,
      badgeColor: 'bg-slate-400',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 space-y-6 p-4 md:p-6">
      {/* ── HERO ──────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 md:p-8 shadow-xl">
        <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-0.5 text-[11px] font-medium uppercase tracking-widest text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
              Admin workspace
            </span>
            <h1 className="mt-3 text-2xl font-bold text-white md:text-3xl">
              Employee File Overview
            </h1>
            <p className="max-w-md text-sm text-slate-400 leading-relaxed">
              Review uploads, approve or reject documents, assign tasks, and
              audit files across the organisation.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/30 text-xs font-bold text-indigo-200">
                {user?.name?.[0]?.toUpperCase() || 'A'}
              </div>
              <p className="text-xs text-slate-400">
                Signed in as{' '}
                <span className="font-semibold text-white">{user?.name}</span>
                <span className="ml-1 text-slate-500">({user?.email})</span>
              </p>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              icon={DocumentTextIcon}
              label="Total Files"
              value={stats.totalFiles}
              sub={`${stats.todayCount} added today`}
              gradient="bg-gradient-to-br from-indigo-600 to-indigo-800"
            />
            <StatCard
              icon={ClockIcon}
              label="Pending"
              value={stats.pending}
              sub={`${stats.reviewing} under review`}
              gradient="bg-gradient-to-br from-amber-500 to-amber-700"
            />
            <StatCard
              icon={ShieldCheckIcon}
              label="Approved"
              value={stats.approved}
              sub={`${stats.rejected} rejected`}
              gradient="bg-gradient-to-br from-emerald-600 to-emerald-800"
            />
            <StatCard
              icon={UsersIcon}
              label="Employees"
              value={stats.employeeCount}
              sub={formatBytes(stats.totalSize) + ' total'}
              gradient="bg-gradient-to-br from-violet-600 to-violet-800"
            />
          </div>
        </div>
      </section>

      {/* ── TABS ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? 'bg-white text-slate-900 shadow-md border border-slate-200'
                  : 'text-slate-500 hover:bg-white/60 hover:text-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${tab.badgeColor}`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── NEEDS REVIEW TAB ─────────────────────────────────── */}
      {activeTab === 'pending' && (
        <section className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50">
                <ClockIcon className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Files needing review
                </h2>
                <p className="text-[11px] text-slate-500">
                  Approve, reject, or mark files under review
                </p>
              </div>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-700 border border-amber-200">
              {needsAttention.length} pending
            </span>
          </div>

          <div className="px-6 py-5">
            {needsAttention.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-14 text-center">
                <CheckCircleIcon className="h-10 w-10 text-emerald-400" />
                <p className="mt-3 text-sm font-semibold text-slate-600">
                  All caught up!
                </p>
                <p className="text-xs text-slate-400">
                  No files are waiting for review.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {needsAttention.map((file) => (
                  <PendingRow
                    key={file.id}
                    file={file}
                    onReview={setReviewFile}
                  />
                ))}
              </ul>
            )}
          </div>

          {/* Quick stats strip */}
          <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 bg-slate-50">
            {[
              {
                label: 'Approved',
                value: stats.approved,
                color: 'text-emerald-600',
                icon: CheckCircleIcon,
              },
              {
                label: 'Rejected',
                value: stats.rejected,
                color: 'text-rose-600',
                icon: XCircleIcon,
              },
              {
                label: 'Reviewing',
                value: stats.reviewing,
                color: 'text-blue-600',
                icon: EyeIcon,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex flex-col items-center gap-1 py-3"
                >
                  <Icon className={`h-4 w-4 ${item.color}`} />
                  <span className={`text-base font-bold ${item.color}`}>
                    {item.value}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── ALL FILES TAB ─────────────────────────────────────── */}
      {activeTab === 'all' && (
        <section className="space-y-4">
          {/* Filter bar */}
          <div className="rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
                  <FunnelIcon className="h-4 w-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Filter employee files
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {filteredFiles.length} file
                    {filteredFiles.length === 1 ? '' : 's'} match current
                    filters
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
                >
                  <option value="today">Today</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="all">All time</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
                >
                  <option value="all">All types</option>
                  <option value="pdf">PDF</option>
                  <option value="image">Images</option>
                  <option value="doc">Office docs</option>
                  <option value="other">Other</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">File name</option>
                  <option value="size">File size</option>
                </select>

                <div className="relative">
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search files, employees…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full min-w-[200px] rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-4 text-xs text-slate-700 placeholder-slate-400 focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                {(search ||
                  typeFilter !== 'all' ||
                  range !== '30d' ||
                  sortBy !== 'newest' ||
                  statusFilter !== 'all') && (
                  <button
                    onClick={() => {
                      setSearch('');
                      setTypeFilter('all');
                      setRange('30d');
                      setSortBy('newest');
                      setStatusFilter('all');
                    }}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-100 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* File list with review button */}
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <FileList
              files={filteredFiles}
              isAdmin
              onPreview={setPreviewFile}
              onShare={setShareFile}
              onStatusChange={updateFileStatus}
              onReview={setReviewFile}
            />
          </div>
        </section>
      )}

      {/* ── TASK MANAGER TAB ─────────────────────────────────── */}
      {activeTab === 'tasks' && (
        <section className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50">
                <PlusCircleIcon className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Task Assignment
                </h2>
                <p className="text-[11px] text-slate-500">
                  Create & track tasks for your team
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-600">
                {tasks.length} task{tasks.length === 1 ? '' : 's'}
              </span>
              <button
                onClick={() => setTaskFormOpen((p) => !p)}
                className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition-colors"
              >
                {taskFormOpen ? 'Collapse' : 'New task'}
                <ChevronDownIcon
                  className={`h-3 w-3 transition-transform ${
                    taskFormOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {taskFormOpen && (
            <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-5">
              <form onSubmit={handleTaskSubmit} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Task title <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={taskForm.title}
                      onChange={handleTaskChange}
                      placeholder="e.g. Upload April payslip"
                      required
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Assign to <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      name="assignedToEmail"
                      value={taskForm.assignedToEmail}
                      onChange={handleTaskChange}
                      placeholder="employee@company.com"
                      required
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Description{' '}
                      <span className="font-normal normal-case text-slate-400">
                        (optional)
                      </span>
                    </label>
                    <input
                      type="text"
                      name="description"
                      value={taskForm.description}
                      onChange={handleTaskChange}
                      placeholder="Short note for the employee…"
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 active:scale-95 transition-all"
                  >
                    <PlusCircleIcon className="h-4 w-4" />
                    Send task
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="px-6 py-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              All tasks
            </h3>
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-10 text-center">
                <ExclamationCircleIcon className="h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-400">
                  No tasks yet
                </p>
                <p className="text-xs text-slate-400">
                  Create your first task above.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {tasks.map((t) => {
                  const cfg =
                    taskStatusConfig[t.status] || taskStatusConfig.pending;
                  return (
                    <li
                      key={t.id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 hover:bg-white hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CheckCircleIcon className="h-4 w-4 flex-shrink-0 text-indigo-400" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {t.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {t.assignedToEmail}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span
                          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cfg.color}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`}
                          />
                          {cfg.label}
                        </span>
                        <select
                          value={t.status}
                          onChange={(e) =>
                            updateTaskStatus(t.id, e.target.value)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-400 cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In progress</option>
                          <option value="done">Done</option>
                        </select>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* ── MODALS ───────────────────────────────────────────── */}
      <PreviewModal
        file={previewFile}
        open={!!previewFile}
        onClose={() => setPreviewFile(null)}
      />
      <ShareModal
        file={shareFile}
        open={!!shareFile}
        onClose={() => setShareFile(null)}
      />
      <ReviewModal
        file={reviewFile}
        open={!!reviewFile}
        onClose={() => setReviewFile(null)}
        onUpdateStatus={updateFileStatus}
      />
    </div>
  );
};

export default AdminDashboard;