const ACCENTS = {
  blue: {
    border: 'border-l-[#2C46AF]',
    iconBg: 'bg-blue-50 text-[#2C46AF]',
    value: 'text-slate-800'
  },
  green: {
    border: 'border-l-green-600',
    iconBg: 'bg-green-50 text-green-600',
    value: 'text-green-600'
  },
  amber: {
    border: 'border-l-amber-500',
    iconBg: 'bg-amber-50 text-amber-600',
    value: 'text-amber-600'
  },
  purple: {
    border: 'border-l-purple-600',
    iconBg: 'bg-purple-50 text-purple-600',
    value: 'text-slate-800'
  }
}

export default function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue'
}) {
  const styles = ACCENTS[accent] || ACCENTS.blue

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-slate-200/80 border-l-4 ${styles.border} p-5 flex items-center justify-between gap-4`}
    >
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 truncate">
          {label}
        </p>
        <h2 className={`text-2xl lg:text-3xl font-extrabold tracking-tight truncate ${styles.value}`}>
          {value}
        </h2>
        {subtitle && (
          <p className="text-xs text-slate-600 mt-1 font-semibold truncate">{subtitle}</p>
        )}
      </div>

      {Icon && (
        <div className={`p-3.5 rounded-xl shrink-0 ${styles.iconBg}`}>
          <Icon className="w-6 h-6 lg:w-7 lg:h-7" />
        </div>
      )}
    </div>
  )
}
