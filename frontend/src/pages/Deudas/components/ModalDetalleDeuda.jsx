import { FileText, Package, Printer, DollarSign, CheckCircle2, History } from 'lucide-react'
import Modal from '../../../components/ui/Modal'
import Button from '../../../components/ui/Button'
import Badge from '../../../components/ui/Badge'

const formateador = new Intl.NumberFormat('es-CO')

export default function ModalDetalleDeuda({
  deudaSeleccionada,
  setDeudaSeleccionada,
  imprimirEstadoDeuda,
  abonarDeuda,
  cobrarDeudaCompleta,
  imprimiendo,
  procesandoAccion = false
}) {
  if (!deudaSeleccionada) return null

  const esPendiente = deudaSeleccionada.estado === 'PENDIENTE'
  const total = parseFloat(deudaSeleccionada.total || 0)
  const abonado = parseFloat(deudaSeleccionada.monto_abonado || 0)
  const saldo = parseFloat(deudaSeleccionada.saldo_pendiente || 0)
  const porcentajePagado = total > 0 ? Math.min(100, Math.round((abonado / total) * 100)) : 0

  return (
    <Modal
      abierto={Boolean(deudaSeleccionada)}
      onCerrar={() => setDeudaSeleccionada(null)}
      title={`Cuenta de ${deudaSeleccionada.cliente_nombre}`}
      subtitle={`Registrada el ${deudaSeleccionada.fecha_formateada} • ${
        deudaSeleccionada.tipo_deuda === 'POS'
          ? 'Productos de Inventario (Pasa a Contabilidad al liquidar)'
          : 'Saldo Manual Representativo (No afecta Contabilidad)'
      }`}
      icon={FileText}
      size="3xl"
      bloquearCierre={procesandoAccion}
      footer={
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap gap-2 items-center">
            <Button
              variant="slate"
              size="sm"
              icon={Printer}
              cargando={imprimiendo}
              disabled={procesandoAccion}
              onClick={() => imprimirEstadoDeuda(deudaSeleccionada)}
            >
              Imprimir Factura
            </Button>

            {esPendiente && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  icon={DollarSign}
                  disabled={procesandoAccion}
                  onClick={() => abonarDeuda(deudaSeleccionada)}
                >
                  Registrar Abono
                </Button>
                <Button
                  variant="success"
                  size="sm"
                  icon={CheckCircle2}
                  disabled={procesandoAccion}
                  onClick={() => cobrarDeudaCompleta(deudaSeleccionada)}
                >
                  Cobrar Todo
                </Button>
              </>
            )}
          </div>

          <div className="text-right space-y-1 min-w-[210px] ml-auto">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Total Inicial:</span>
              <span className="font-bold text-slate-700">${formateador.format(total)}</span>
            </div>
            <div className="flex justify-between text-xs text-green-600">
              <span>Total Abonado:</span>
              <span className="font-bold">${formateador.format(abonado)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-amber-700 border-t border-slate-200 pt-1">
              <span>Saldo Restante:</span>
              <span>${formateador.format(saldo)}</span>
            </div>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Estado de la Cuenta
              </span>
              <Badge variant={esPendiente ? 'amber' : 'green'}>
                {esPendiente ? 'Pendiente' : 'Pagada'}
              </Badge>
            </div>
            <span className="text-xs font-bold text-slate-600">{porcentajePagado}% pagado</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                porcentajePagado >= 100 ? 'bg-green-600' : 'bg-[#2C46AF]'
              }`}
              style={{ width: `${porcentajePagado}%` }}
            />
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
            Productos / Conceptos Adeudados
          </h3>
          {deudaSeleccionada.tipo_deuda === 'MANUAL' ? (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex justify-between items-center gap-4">
              <div>
                <p className="font-bold text-slate-800">
                  {deudaSeleccionada.descripcion_manual || 'Saldo pendiente de compra'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Registro representativo (la venta principal ya fue ingresada en caja)
                </p>
              </div>
              <span className="text-lg font-extrabold text-amber-800 whitespace-nowrap">
                ${formateador.format(total)}
              </span>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-3 text-slate-500 font-bold text-xs uppercase">Producto</th>
                    <th className="p-3 text-slate-500 font-bold text-xs uppercase text-center">
                      Formato
                    </th>
                    <th className="p-3 text-slate-500 font-bold text-xs uppercase text-center">
                      Cant.
                    </th>
                    <th className="p-3 text-slate-500 font-bold text-xs uppercase text-right">
                      Precio Und.
                    </th>
                    <th className="p-3 text-slate-500 font-bold text-xs uppercase text-right">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deudaSeleccionada.detalles && deudaSeleccionada.detalles.length > 0 ? (
                    deudaSeleccionada.detalles.map((d, idx) => (
                      <tr key={d.id || idx} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-800 text-sm">
                          <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-[#2C46AF] shrink-0" />
                            <span>{d.producto_nombre}</span>
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <Badge variant="blue">{d.tipo_unidad}</Badge>
                        </td>
                        <td className="p-3 text-center font-bold text-slate-700 text-sm">
                          {d.cantidad}
                        </td>
                        <td className="p-3 text-right text-slate-600 text-sm whitespace-nowrap">
                          ${formateador.format(parseFloat(d.precio_unitario_aplicado || 0))}
                        </td>
                        <td className="p-3 text-right font-bold text-slate-800 text-sm whitespace-nowrap">
                          ${formateador.format(parseFloat(d.subtotal || 0))}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="p-6 text-center text-slate-500 text-sm italic">
                        Sin productos detallados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <History className="w-4 h-4 text-[#2C46AF]" />
            Historial de Abonos Realizados
          </h3>
          {deudaSeleccionada.abonos && deudaSeleccionada.abonos.length > 0 ? (
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              {deudaSeleccionada.abonos.map((abono) => (
                <div key={abono.id} className="p-3 flex justify-between items-center text-sm">
                  <span className="text-slate-600 font-medium">{abono.fecha_formateada}</span>
                  <span className="font-bold text-green-600 whitespace-nowrap">
                    + ${formateador.format(parseFloat(abono.monto || 0))}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              Aún no se han registrado abonos para esta cuenta.
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
