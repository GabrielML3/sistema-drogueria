import { useEffect } from 'react'
import { X } from 'lucide-react'

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl'
}

export default function Modal({
  abierto,
  onCerrar,
  title,
  subtitle,
  icon: Icon,
  iconClassName = '',
  headerVariant = 'light',
  size = 'lg',
  bloquearCierre = false,
  footer = null,
  bodyClassName = 'p-6',
  children
}) {
  useEffect(() => {
    if (!abierto) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !bloquearCierre) {
        event.stopPropagation()
        onCerrar?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [abierto, bloquearCierre, onCerrar])

  if (!abierto) return null

  const esOscuro = headerVariant === 'dark'

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center z-50 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !bloquearCierre) {
          onCerrar?.()
        }
      }}
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl border border-slate-200 w-full ${
          SIZE_CLASSES[size] || SIZE_CLASSES.lg
        } max-h-[92vh] flex flex-col overflow-hidden`}
      >
        <div
          className={`px-5 py-4 border-b flex justify-between items-start gap-4 shrink-0 ${
            esOscuro
              ? 'bg-slate-800 text-white border-slate-700'
              : 'bg-slate-50 text-slate-800 border-slate-200'
          }`}
        >
          <div className="min-w-0">
            <h2
              className={`text-lg sm:text-xl font-bold flex items-center gap-2 ${
                esOscuro ? 'text-white' : 'text-[#2C46AF]'
              }`}
            >
              {Icon && (
                <Icon
                  className={`w-5 h-5 shrink-0 ${
                    iconClassName || (esOscuro ? 'text-amber-400' : 'text-[#2C46AF]')
                  }`}
                />
              )}
              <span className="truncate">{title}</span>
            </h2>
            {subtitle && (
              <p
                className={`text-xs sm:text-sm font-medium mt-1 ${
                  esOscuro ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={bloquearCierre}
            onClick={onCerrar}
            aria-label="Cerrar ventana"
            className={`p-1.5 rounded-lg transition-colors shrink-0 disabled:opacity-40 cursor-pointer ${
              esOscuro
                ? 'text-slate-300 hover:text-white hover:bg-slate-700'
                : 'text-slate-400 hover:text-red-600 hover:bg-slate-200/70'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className={`overflow-y-auto flex-1 ${bodyClassName}`}>{children}</div>

        {footer && (
          <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
