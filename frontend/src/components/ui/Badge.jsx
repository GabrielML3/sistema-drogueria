const BADGE_VARIANTS = {
  blue: 'bg-blue-50 text-[#2C46AF] border-blue-200',
  green: 'bg-green-50 text-green-700 border-green-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200'
}

export default function Badge({ children, variant = 'slate', className = '', title }) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.slate
      } ${className}`}
    >
      {children}
    </span>
  )
}
