import { memo } from 'react'
import { Package, ShoppingCart, Plus, AlertTriangle } from 'lucide-react'
import Badge from '../../../components/ui/Badge'

const formateador = new Intl.NumberFormat('es-CO')

const ProductoVenta = memo(function ProductoVenta({ producto, onAgregar }) {
  const stock = Number(producto.stock_actual_unidades || 0)
  const stockMinimo = Number(producto.stock_minimo_alerta || 0)
  const sinStock = stock <= 0
  const bajoStock = !sinStock && stock <= stockMinimo

  const udsCaja = Number(producto.unidades_por_caja || 1)
  const udsBlister = Number(producto.unidades_por_blister || 1)

  const puedeCaja = stock >= udsCaja
  const puedeBlister = stock >= udsBlister
  const puedeUnidad = stock >= 1

  const formatearPrecio = (valor) => `$${formateador.format(parseFloat(valor || 0))}`

  return (
    <div
      className={`bg-white p-4 rounded-xl shadow-sm border transition-all flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 ${
        sinStock
          ? 'border-red-200/80 bg-red-50/20 opacity-80'
          : 'border-slate-200/80 hover:border-[#2C46AF]/35 hover:shadow-md'
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-slate-800 text-base sm:text-lg leading-snug">
            {producto.nombre}
          </h3>
          {sinStock ? (
            <Badge variant="red">
              <AlertTriangle className="w-3 h-3" />
              Agotado
            </Badge>
          ) : bajoStock ? (
            <Badge variant="amber">Stock bajo: {stock} und.</Badge>
          ) : (
            <Badge variant="blue">Stock: {stock} und.</Badge>
          )}
        </div>

        <p className="text-xs text-slate-500 font-mono mt-1">
          {producto.codigo_barras || 'Sin código de barras'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 shrink-0 w-full lg:w-auto">
        {producto.tipo_presentacion !== 'SIMPLE' &&
          parseFloat(producto.precio_venta_caja) > 0 && (
            <button
              type="button"
              disabled={!puedeCaja}
              onClick={() => onAgregar(producto, 'CAJA', producto.precio_venta_caja)}
              title={!puedeCaja ? `Requiere al menos ${udsCaja} und. en stock` : 'Agregar 1 caja'}
              className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-2 rounded-lg font-bold text-xs sm:text-sm transition-colors border border-indigo-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Package className="w-4 h-4 shrink-0" />
              <span>
                Caja{udsCaja > 1 ? ` (x${udsCaja})` : ''}:{' '}
                {formatearPrecio(producto.precio_venta_caja)}
              </span>
            </button>
          )}

        {producto.tipo_presentacion === 'COMPLETO' &&
          parseFloat(producto.precio_venta_blister) > 0 && (
            <button
              type="button"
              disabled={!puedeBlister}
              onClick={() => onAgregar(producto, 'BLISTER', producto.precio_venta_blister)}
              title={
                !puedeBlister ? `Requiere al menos ${udsBlister} und. en stock` : 'Agregar 1 blíster'
              }
              className="flex items-center gap-1.5 bg-blue-50 text-[#2C46AF] hover:bg-blue-100 px-3 py-2 rounded-lg font-bold text-xs sm:text-sm transition-colors border border-blue-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>
                Blíster{udsBlister > 1 ? ` (x${udsBlister})` : ''}:{' '}
                {formatearPrecio(producto.precio_venta_blister)}
              </span>
            </button>
          )}

        <button
          type="button"
          disabled={!puedeUnidad}
          onClick={() => onAgregar(producto, 'UNIDAD', producto.precio_venta_unidad)}
          title={!puedeUnidad ? 'Producto agotado' : 'Agregar 1 unidad'}
          className="flex items-center gap-1.5 bg-green-50 text-green-700 hover:bg-green-100 px-3 py-2 rounded-lg font-bold text-xs sm:text-sm transition-colors border border-green-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Und: {formatearPrecio(producto.precio_venta_unidad)}</span>
        </button>
      </div>
    </div>
  )
})

export default ProductoVenta
