import { useState, useEffect, memo } from 'react'
import { Plus, Minus, Trash2 } from 'lucide-react'
import Badge from '../../../components/ui/Badge'

const formateador = new Intl.NumberFormat('es-CO')

const ItemCarrito = memo(function ItemCarrito({
  item,
  onEliminar,
  onActualizarCantidad,
  onFijarCantidad,
  onTerminarEdicion
}) {
  const precioUnitario = parseFloat(item.precioVentaReal || 0)
  const subtotal = precioUnitario * (item.cantidad || 0)
  const [valorLocal, setValorLocal] = useState(item.cantidad)

  useEffect(() => {
    setValorLocal(item.cantidad)
  }, [item.cantidad])

  const handleChange = (e) => {
    const texto = e.target.value
    setValorLocal(texto)

    const num = parseInt(texto, 10)
    if (!isNaN(num) && num >= 1) {
      onFijarCantidad(item.idUnico, num)
    }
  }

  const handleBlur = () => {
    const num = parseInt(valorLocal, 10)
    if (isNaN(num) || num < 1) {
      setValorLocal(1)
      onFijarCantidad(item.idUnico, 1)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleBlur()
      onTerminarEdicion?.()
    }
  }

  return (
    <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm hover:border-slate-300 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold text-slate-800 text-sm truncate" title={item.nombre}>
            {item.nombre}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="blue" className="text-[11px] py-0">
              {item.tipo_unidad}
            </Badge>
            <span className="text-xs text-slate-500 font-medium">
              ${formateador.format(precioUnitario)} c/u
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onEliminar(item.idUnico)}
          className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
          title="Quitar producto"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-100">
        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => onActualizarCantidad(item.idUnico, -1)}
            disabled={item.cantidad <= 1}
            className="p-1.5 hover:bg-white rounded-md text-slate-600 transition-colors disabled:opacity-40 cursor-pointer"
            title="Restar 1"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <input
            type="number"
            min="1"
            value={valorLocal}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            onFocus={(e) => e.target.select()}
            aria-label={`Cantidad de ${item.nombre}`}
            className="w-11 text-center font-bold text-slate-800 bg-transparent focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#2C46AF] rounded text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />

          <button
            type="button"
            onClick={() => onActualizarCantidad(item.idUnico, 1)}
            className="p-1.5 hover:bg-white rounded-md text-slate-600 transition-colors cursor-pointer"
            title="Sumar 1"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <span className="text-base font-extrabold text-slate-800">
          ${formateador.format(subtotal)}
        </span>
      </div>
    </div>
  )
})

export default ItemCarrito
