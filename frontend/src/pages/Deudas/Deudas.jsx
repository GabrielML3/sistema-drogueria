import { useState } from 'react'
import {
  Users,
  DollarSign,
  Search,
  PlusCircle,
  Eye,
  Printer,
  CheckCircle2,
  Trash2,
  HandCoins,
  BookOpen
} from 'lucide-react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import StatCard from '../../components/ui/StatCard'
import EmptyState from '../../components/ui/EmptyState'
import { PageDashboardSkeleton } from '../../components/ui/Skeletons'
import ModalDetalleDeuda from './components/ModalDetalleDeuda'
import ModalDeudaManual from './components/ModalDeudaManual'
import { useDeudas } from './hooks/useDeudas'

const formateador = new Intl.NumberFormat('es-CO')

export default function Deudas() {
  const {
    deudasFiltradas,
    clientes,
    cargando,
    guardandoManual,
    procesandoAccion,
    busqueda,
    setBusqueda,
    filtroEstado,
    setFiltroEstado,
    deudaSeleccionada,
    setDeudaSeleccionada,
    imprimiendo,
    totalPorCobrar,
    totalDeudoresActivos,
    totalAbonadoActivo,
    imprimirEstadoDeuda,
    abonarDeuda,
    cobrarDeudaCompleta,
    crearDeudaManual,
    eliminarDeuda
  } = useDeudas()

  const [modalManualAbierto, setModalManualAbierto] = useState(false)

  if (cargando) {
    return <PageDashboardSkeleton showKpis cols={7} />
  }

  return (
    <div className="flex flex-col h-full bg-slate-100 p-5 lg:p-6 overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-4 shrink-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-800 tracking-tight">
            Deudas y Cuentas por Cobrar
          </h1>
          <p className="text-sm text-slate-500">
            Control de clientes fiados, abonos parciales y saldos pendientes
          </p>
        </div>

        <Button onClick={() => setModalManualAbierto(true)} icon={PlusCircle}>
          Registrar Saldo Manual
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5 shrink-0">
        <StatCard
          label="Saldo Total por Cobrar"
          value={`$ ${formateador.format(totalPorCobrar)}`}
          icon={HandCoins}
          accent="amber"
        />
        <StatCard
          label="Cuentas Pendientes"
          value={formateador.format(totalDeudoresActivos)}
          icon={Users}
          accent="blue"
        />
        <StatCard
          label="Abonos Recibidos (En Curso)"
          value={`$ ${formateador.format(totalAbonadoActivo)}`}
          icon={DollarSign}
          accent="green"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col flex-1 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <Input
            icon={Search}
            placeholder="Buscar por nombre del deudor, nota o ID..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full lg:max-w-md"
          />

          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
            {[
              { id: 'PENDIENTE', label: 'Pendientes' },
              { id: 'PAGADA', label: 'Pagadas (Historial)' },
              { id: 'TODOS', label: 'Todas' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFiltroEstado(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  filtroEstado === tab.id
                    ? 'bg-[#2C46AF] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white sticky top-0 shadow-xs z-10 border-b border-slate-200">
              <tr>
                <th className="p-3.5 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  Cliente / Deudor
                </th>
                <th className="p-3.5 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  Fecha
                </th>
                <th className="p-3.5 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  Detalle / Tipo
                </th>
                <th className="p-3.5 text-xs uppercase tracking-wider text-slate-500 font-bold text-right">
                  Total
                </th>
                <th className="p-3.5 text-xs uppercase tracking-wider text-slate-500 font-bold text-right">
                  Abonado
                </th>
                <th className="p-3.5 text-xs uppercase tracking-wider text-slate-500 font-bold text-right">
                  Saldo Restante
                </th>
                <th className="p-3.5 text-xs uppercase tracking-wider text-slate-500 font-bold text-center">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deudasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-4">
                    <EmptyState
                      icon={BookOpen}
                      title="No hay cuentas registradas para este filtro"
                      description={
                        busqueda
                          ? `No se encontraron coincidencias para "${busqueda}".`
                          : 'Cuando fíes desde Punto de Venta o registres un saldo manual aparecerán aquí.'
                      }
                    />
                  </td>
                </tr>
              ) : (
                deudasFiltradas.map((deuda) => {
                  const esPendiente = deuda.estado === 'PENDIENTE'
                  return (
                    <tr key={deuda.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <div className="font-bold text-slate-800 text-sm">
                          {deuda.cliente_nombre}
                        </div>
                        {deuda.cliente_telefono && (
                          <div className="text-xs text-slate-500">{deuda.cliente_telefono}</div>
                        )}
                      </td>
                      <td className="p-3.5 text-slate-600 text-xs sm:text-sm font-medium whitespace-nowrap">
                        {deuda.fecha_formateada}
                      </td>
                      <td className="p-3.5">
                        {deuda.tipo_deuda === 'POS' ? (
                          <Badge variant="blue">
                            {deuda.detalles?.length || 0} Productos (POS)
                          </Badge>
                        ) : (
                          <Badge
                            variant="amber"
                            className="max-w-[210px] truncate"
                            title={deuda.descripcion_manual}
                          >
                            Manual: {deuda.descripcion_manual || 'Saldo'}
                          </Badge>
                        )}
                      </td>
                      <td className="p-3.5 text-right font-bold text-slate-700 text-sm whitespace-nowrap">
                        $ {formateador.format(parseFloat(deuda.total || 0))}
                      </td>
                      <td className="p-3.5 text-right font-bold text-green-600 text-sm whitespace-nowrap">
                        $ {formateador.format(parseFloat(deuda.monto_abonado || 0))}
                      </td>
                      <td className="p-3.5 text-right font-extrabold text-amber-700 text-sm sm:text-base whitespace-nowrap">
                        $ {formateador.format(parseFloat(deuda.saldo_pendiente || 0))}
                      </td>
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDeudaSeleccionada(deuda)}
                            className="text-[#2C46AF] hover:text-[#1E3185] bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors cursor-pointer"
                            title="Ver productos y abonos"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => imprimirEstadoDeuda(deuda)}
                            disabled={imprimiendo}
                            className="text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 p-2 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                            title="Imprimir factura de deuda"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {esPendiente && (
                            <>
                              <Button
                                size="xs"
                                variant="amberSoft"
                                icon={DollarSign}
                                disabled={procesandoAccion}
                                onClick={() => abonarDeuda(deuda)}
                                title="Registrar un abono parcial"
                              >
                                Abonar
                              </Button>

                              <Button
                                size="xs"
                                variant="success"
                                icon={CheckCircle2}
                                disabled={procesandoAccion}
                                onClick={() => cobrarDeudaCompleta(deuda)}
                                title="Cobrar todo y enviar a Contabilidad"
                              >
                                Cobrar
                              </Button>
                            </>
                          )}

                          <button
                            type="button"
                            disabled={procesandoAccion}
                            onClick={() => eliminarDeuda(deuda)}
                            className="text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                            title="Eliminar registro"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalDetalleDeuda
        deudaSeleccionada={deudaSeleccionada}
        setDeudaSeleccionada={setDeudaSeleccionada}
        imprimirEstadoDeuda={imprimirEstadoDeuda}
        abonarDeuda={abonarDeuda}
        cobrarDeudaCompleta={cobrarDeudaCompleta}
        imprimiendo={imprimiendo}
        procesandoAccion={procesandoAccion}
      />

      <ModalDeudaManual
        abierto={modalManualAbierto}
        onCerrar={() => setModalManualAbierto(false)}
        clientes={clientes}
        guardando={guardandoManual}
        onGuardar={crearDeudaManual}
      />
    </div>
  )
}
