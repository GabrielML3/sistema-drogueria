import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  {
    label,
    name,
    id,
    type = 'text',
    icon: Icon,
    required = false,
    error = '',
    helperText = '',
    className = '',
    inputClassName = '',
    ...props
  },
  ref
) {
  const inputId = id || name

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className={`h-4 w-4 ${error ? 'text-red-400' : 'text-slate-400'}`} />
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          type={type}
          name={name}
          required={required}
          aria-invalid={Boolean(error)}
          className={`w-full py-2.5 pr-3 text-sm rounded-lg border transition-colors bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed ${
            Icon ? 'pl-9' : 'pl-3'
          } ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-[#2C46AF] focus:ring-[#2C46AF]/20'
          } ${inputClassName}`}
          {...props}
        />
      </div>

      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-slate-500">{helperText}</p>
      ) : null}
    </div>
  )
})

export default Input
