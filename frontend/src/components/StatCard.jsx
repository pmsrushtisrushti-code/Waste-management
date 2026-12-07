export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'green' }) {
  const accents = {
    green: 'bg-leaf-100 text-forest-900',
    dark: 'bg-forest-900 text-leaf-100',
    amber: 'bg-amber-100 text-amber-800',
    sky: 'bg-sky-100 text-sky-800',
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-beige-300/80 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-700/80">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-forest-950 font-display">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-stone-500 font-medium">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${accents[accent] || accents.green}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
