const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Accepted: 'bg-sky-100 text-sky-800 border-sky-200',
  'Collector Assigned': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  'In Progress': 'bg-purple-100 text-purple-800 border-purple-200',
  Completed: 'bg-leaf-100 text-forest-900 border-leaf-200',
  Cancelled: 'bg-red-100 text-red-800 border-red-200',
  Available: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  Processing: 'bg-cyan-100 text-cyan-900 border-cyan-200',
  'Not Ready': 'bg-stone-100 text-stone-600 border-stone-200',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-stone-100 text-stone-700 border-stone-200';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  );
}
