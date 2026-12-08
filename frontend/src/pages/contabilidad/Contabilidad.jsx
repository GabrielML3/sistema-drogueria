import { memo } from 'react'
import {
  DollarSign,
  TrendingUp,
  ShoppingCart,
  Calendar,
  Filter,
  Eye,
  Printer,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Receipt
} from 'lucide-react'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import StatCard from '../../components/ui/StatCard'
import EmptyState from '../../components/ui/EmptyState'
import { PageDashboardSkeleton } from '../../components/ui/Skeletons'
import ModalDetalleVenta from './components/ModalDetalleVenta'
import { useContabilidad } from './hooks/useContabilidad'

const formateadorNumero = new Intl.NumberFormat('es-CO')

const FilaVenta = memo(function FilaVenta({
  venta,
  imprimiendo,
  procesandoAccion,
  onVerDetalle,
  onReimprimir,
  onAnular
}) {
  return (
    <tr className="hover:bg-slate-50/80 transition-colors">
      <td className="p-3.5 lg:p-4 font-bold text-slate-700 whitespace-nowrap">
        # {venta.id.toString().padStart(5, '0')}
      </td>
      <td className="p-3.5 lg:p-4 text-slate-600 text-xs sm:text-sm font-medium whitespace-nowrap">
        {venta.fecha_formateada}
      </td>
      <td className="p-3.5 lg:p-4 text-right font-bold text-slate-800 text-sm whitespace-nowrap">
        $ {formateadorNumero.format(parseFloat(venta.total || 0))}
      </td>
      <td className="p-3.5 lg:p-4 text-right font-bold text-green-600 text-sm whitespace-nowrap">
        $ {formateadorNumero.format(parseFloat(venta.ganancia_neta || 0))}
      </td>
      <td className="p-3.5 lg:p-4 text-center whitespace-nowrap">
        <Badge variant="green">Completada</Badge>
      </td>
      <td className="p-3.5 lg:p-4 text-center whitespace-nowrap">
        <div className="inline-flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => onVerDetalle(venta)}
            className="text-[#2C46AF] hover:text-[#1E3185] bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors cursor-pointer"
            title="Ver detalles de la venta"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onReimprimir(venta)}
            disabled={imprimiendo}
            className="text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 p-2 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            title="Imprimir Factura POS"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={procesandoAccion}
            onClick={() => onAnular(venta.id)}
            className="text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            title="Anular Factura Completa"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  )
})

export default function Contabilidad() {
  const {
    cargando,
    cargandoTabla,
    cargandoDetalle,
    procesandoAccion,
    ventasFiltradas,
    ventaSeleccionada,
    setVentaSeleccionada,
    abrirDetalleVenta,
    tipoFiltro,
    setTipoFiltro,
    fechaInicio,
    setFechaInicio,
    fechaFin,
    setFechaFin,
    paginacion,
    cambiarPagina,
    cambiarPageSize,
    imprimiendo,
    totalIngresos,
    totalGanancia,
    margenGanancia,
    totalVentas,
    reimprimirFactura,
    eliminarItemFactura,
    anularVenta
  } = useContabilidad()

  if (cargando) {
    return <PageDashboardSkeleton showKpis cols={6} />
  }

  const inicioRango =
    paginacion.count === 0 ? 0 : (paginacion.page - 1) * paginacion.pageSize + 1
  const finRango = Math.min(paginacion.page * paginacion.pageSize, paginacion.count)

  return (
    <div className="flex flex-col h-full bg-slate-100 p-5 lg:p-6 overflow-hidden">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-5 gap-4 shrink-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-800 tracking-tight">
            Contabilidad y Finanzas
          </h1>
          <p className="text-sm text-slate-500">
            Resumen interactivo de cuadre de caja y auditoría
          </p>
        </div>

        <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center text-slate-500 pl-1.5">
            <Filter className="w-4 h-4 mr-1.5" />
            <span className="font-bold text-xs uppercase tracking-wide">Filtrar:</span>
          </div>

          <select
            value={tipoFiltro}
            onChange={(e) => setTipoFiltro(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#2C46AF] focus:ring-2 focus:ring-[#2C46AF]/20 font-semibold text-slate-700"
          >
            <option value="HOY">Ventas de Hoy</option>
            <option value="FECHA_EXACTA">Un Día Específico</option>
            <option value="RANGO">Rango de Fechas</option>
            <option value="TODO">Histórico Completo</option>
          </select>

          {tipoFiltro === 'FECHA_EXACTA' && (
            <Input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              inputClassName="py-2"
            />
          )}

          {tipoFiltro === 'RANGO' && (
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                inputClassName="py-2"
              />
              <span className="text-slate-400 font-bold text-xs uppercase">a</span>
              <Input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                inputClassName="py-2"
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5 shrink-0">
        <StatCard
          label="Ingresos Totales"
          value={`$ ${formateadorNumero.format(totalIngresos)}`}
          icon={DollarSign}
          accent="blue"
        />
        <StatCard
          label="Ganancia Neta Real"
          value={`$ ${formateadorNumero.format(totalGanancia)}`}
          subtitle={`Margen promedio: ${margenGanancia}%`}
          icon={TrendingUp}
          accent="green"
        />
        <StatCard
          label="Ventas Realizadas"
          value={formateadorNumero.format(totalVentas)}
          icon={ShoppingCart}
          accent="purple"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col flex-1 overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-slate-500" />
            <h3 className="font-bold text-slate-700 text-sm sm:text-base">
              {tipoFiltro === 'HOY' ? 'Transacciones del Día' : 'Resultados de la Búsqueda'}
            </h3>
            {cargandoTabla && (
              <span className="ml-3 inline-flex items-center text-xs font-semibold text-[#2C46AF]">
                <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                Actualizando...
              </span>
            )}
          </div>

          <div className="text-xs sm:text-sm text-slate-500 font-medium">
            Mostrando{' '}
            <span className="font-bold text-slate-700">
              {inicioRango}–{finRango}
            </span>{' '}
            de{' '}
            <span className="font-bold text-slate-700">
              {formateadorNumero.format(paginacion.count)}
            </span>{' '}
            facturas
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white sticky top-0 shadow-xs z-10 border-b border-slate-200">
              <tr>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  ID Factura
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  Fecha y Hora
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold text-right">
                  Monto Cobrado
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold text-right">
                  Ganancia
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold text-center">
                  Estado
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold text-center">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-slate-100 ${
                cargandoTabla ? 'opacity-60 transition-opacity' : ''
              }`}
            >
              {ventasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-4">
                    <EmptyState
                      icon={Receipt}
                      title="No hay transacciones para el filtro seleccionado"
                      description="Prueba cambiando el rango de fechas o seleccionando Histórico Completo."
                    />
                  </td>
                </tr>
              ) : (
                ventasFiltradas.map((venta) => (
                  <FilaVenta
                    key={venta.id}
                    venta={venta}
                    imprimiendo={imprimiendo}
                    procesandoAccion={procesandoAccion}
                    onVerDetalle={abrirDetalleVenta}
                    onReimprimir={reimprimirFactura}
                    onAnular={anularVenta}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-wrap justify-between items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
            <span>Filas por página:</span>
            <select
              value={paginacion.pageSize}
              onChange={(e) => cambiarPageSize(e.target.value)}
              className="px-2 py-1 border border-slate-300 rounded-md bg-white text-slate-700 font-semibold focus:outline-none focus:border-[#2C46AF]"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm text-slate-600 font-medium mr-2">
              Página <span className="font-bold text-slate-800">{paginacion.page}</span> de{' '}
              <span className="font-bold text-slate-800">{paginacion.totalPages}</span>
            </span>
            <button
              type="button"
              onClick={() => cambiarPagina(paginacion.page - 1)}
              disabled={!paginacion.hasPrevious || cargandoTabla}
              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => cambiarPagina(paginacion.page + 1)}
              disabled={!paginacion.hasNext || cargandoTabla}
              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Siguiente
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>

      <ModalDetalleVenta
        ventaSeleccionada={ventaSeleccionada}
        setVentaSeleccionada={setVentaSeleccionada}
        cargandoDetalle={cargandoDetalle}
        procesandoAccion={procesandoAccion}
        reimprimirFactura={reimprimirFactura}
        eliminarItemFactura={eliminarItemFactura}
        anularVenta={anularVenta}
        imprimiendo={imprimiendo}
      />
    </div>
  )
}
