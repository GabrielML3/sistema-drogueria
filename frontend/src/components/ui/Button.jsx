import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-[#2C46AF] hover:bg-[#1E3185] text-white border border-transparent shadow-sm',
  secondary:
    'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm',
  danger:
    'bg-red-600 hover:bg-red-700 text-white border border-transparent shadow-sm',
  dangerSoft:
    'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 shadow-sm',
  success:
    'bg-green-600 hover:bg-green-700 text-white border border-transparent shadow-sm',
  amber:
    'bg-amber-600 hover:bg-amber-700 text-white border border-transparent shadow-sm',
  amberSoft:
    'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 shadow-sm',
  slate:
    'bg-slate-700 hover:bg-slate-800 text-white border border-transparent shadow-sm',
  ghost:
    'bg-transparent hover:bg-slate-100 text-slate-700 border border-transparent shadow-none'
}

const SIZES = {
  xs: 'px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'px-3.5 py-2 text-xs sm:text-sm rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-lg gap-2',
  lg: 'px-5 py-3 text-base rounded-xl gap-2'
}

export default function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  cargando = false,
  icon: Icon,
  ...props
}) {
  const variantClass = VARIANTS[variant] || VARIANTS.primary
  const sizeClass = SIZES[size] || SIZES.md

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || cargando}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap ${sizeClass} ${variantClass} ${className}`}
      {...props}
    >
      {cargando ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}

      {children}
    </button>
  )
}
