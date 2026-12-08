import {
  Search,
  ShoppingCart,
  Trash2,
  DollarSign,
  Printer,
  HandCoins,
  Barcode,
  PackageSearch
} from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ProductoVenta from './components/ProductoVenta'
import ItemCarrito from './components/ItemCarrito'
import ModalFiarVenta from './components/ModalFiarVenta'
import { useCarrito } from './hooks/useCarrito'

const formateador = new Intl.NumberFormat('es-CO')

export default function PuntoVenta() {
  const {
    busqueda,
    setBusqueda,
    carrito,
    cargando,
    cargandoCatalogo,
    totalProductos,
    resultados,
    totalPagar,
    buscadorRef,
    enfocarBuscador,
    agregarAlCarrito,
    actualizarCantidad,
    fijarCantidadDirecta,
    eliminarDelCarrito,
    limpiarCarrito,
    facturarVenta,
    modalFiarAbierto,
    setModalFiarAbierto,
    cerrarModalFiar,
    registrarFiado
  } = useCarrito()

  const manejarEscaneo = (e) => {
    e.preventDefault()
    enfocarBuscador(true)
  }

  const carritoVacio = carrito.length === 0

  return (
    <div className="flex flex-col md:flex-row h-full bg-slate-100 overflow-hidden">
      <div className="flex-1 min-w-0 flex flex-col p-5 lg:p-6 border-r border-slate-200 overflow-hidden">
        <div className="flex flex-wrap justify-between items-start gap-2 mb-5">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-800 tracking-tight">
              Punto de Venta
            </h1>
            <p className="text-sm text-slate-500">
              Escanea un código de barras o escribe el nombre del medicamento
            </p>
          </div>
          {!cargandoCatalogo && (
            <Badge variant="slate">{formateador.format(totalProductos)} productos en catálogo</Badge>
          )}
        </div>

        <form onSubmit={manejarEscaneo} className="mb-5">
          <Input
            ref={buscadorRef}
            name="busqueda"
            icon={Search}
            placeholder="Escribe el nombre o escanea un código de barras..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            inputClassName="py-3 text-base shadow-sm"
          />
          <button type="submit" className="hidden">
            Buscar
          </button>
        </form>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {cargandoCatalogo ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center"
                >
                  <div className="space-y-2">
                    <div className="h-5 w-48 bg-slate-200 rounded" />
                    <div className="h-3.5 w-32 bg-slate-200 rounded" />
                  </div>
                  <div className="flex gap-2">
                    <div className="h-9 w-24 bg-slate-200 rounded-lg" />
                    <div className="h-9 w-24 bg-slate-200 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : !busqueda.trim() ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 h-full min-h-[260px] flex items-center justify-center">
              <EmptyState
                icon={Barcode}
                title="Listo para facturar"
                description="El buscador está enfocado automáticamente. Escanea el código de barras con el lector o escribe el nombre del producto para ver sus presentaciones."
              />
            </div>
          ) : resultados.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300">
              <EmptyState
                icon={PackageSearch}
                title={`Sin resultados para "${busqueda}"`}
                description="Verifica el nombre o código de barras, o registra el producto desde el módulo de Inventario."
              />
            </div>
          ) : (
            resultados.map((producto) => (
              <ProductoVenta
                key={producto.id}
                producto={producto}
                onAgregar={agregarAlCarrito}
              />
            ))
          )}
        </div>
      </div>

      <div
        className="w-full md:w-[350px] lg:w-[390px] xl:w-[420px] bg-white flex flex-col shadow-lg border-l border-slate-200 z-10 shrink-0"
        onMouseLeave={() => {
          const activeTag = document.activeElement?.tagName
          if (!modalFiarAbierto && activeTag !== 'INPUT') {
            enfocarBuscador()
          }
        }}
      >
        <div className="px-5 py-4 bg-slate-800 text-white flex justify-between items-center shrink-0">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-blue-300" />
            Factura Actual
          </h2>
          <span className="bg-slate-700 px-3 py-1 rounded-full text-xs font-bold">
            {carrito.length} {carrito.length === 1 ? 'Ítem' : 'Ítems'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-slate-50">
          {carritoVacio ? (
            <div className="h-full flex items-center justify-center">
              <EmptyState
                icon={ShoppingCart}
                title="El carrito está vacío"
                description="Selecciona Caja, Blíster o Unidad en los resultados para agregar productos."
                compact
              />
            </div>
          ) : (
            carrito.map((item) => (
              <ItemCarrito
                key={item.idUnico}
                item={item}
                onEliminar={eliminarDelCarrito}
                onActualizarCantidad={actualizarCantidad}
                onFijarCantidad={fijarCantidadDirecta}
                onTerminarEdicion={() => enfocarBuscador(true)}
              />
            ))
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-200 shadow-[0_-8px_20px_-6px_rgba(15,23,42,0.08)] shrink-0">
          <div className="flex justify-between items-baseline mb-3.5">
            <span className="text-slate-500 font-bold text-xs uppercase tracking-wider">
              Total a pagar
            </span>
            <span className="text-3xl font-extrabold text-[#2C46AF] tracking-tight">
              ${formateador.format(totalPagar)}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              variant="success"
              size="lg"
              disabled={carritoVacio}
              onClick={() => facturarVenta(false)}
              cargando={cargando}
              icon={DollarSign}
              className="w-full uppercase tracking-wider"
            >
              Cobrar Venta
            </Button>

            <div className="flex items-center gap-2">
              {!carritoVacio && (
                <Button
                  variant="dangerSoft"
                  size="sm"
                  disabled={cargando}
                  onClick={limpiarCarrito}
                  title="Vaciar carrito"
                  className="px-2.5 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}

              <Button
                variant="secondary"
                size="sm"
                disabled={carritoVacio}
                onClick={() => facturarVenta(true)}
                cargando={cargando}
                icon={Printer}
                className="flex-1 text-[#2C46AF] border-blue-200 hover:bg-blue-50"
              >
                Imprimir y Cobrar
              </Button>

              <Button
                variant="amberSoft"
                size="sm"
                disabled={carritoVacio || cargando}
                onClick={() => setModalFiarAbierto(true)}
                icon={HandCoins}
                title="Registrar como Deuda / Fiado"
                className="shrink-0"
              >
                Fiar
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ModalFiarVenta
        abierto={modalFiarAbierto}
        onCerrar={cerrarModalFiar}
        onConfirmarFiado={registrarFiado}
        totalPagar={totalPagar}
        cargando={cargando}
      />
    </div>
  )
}
