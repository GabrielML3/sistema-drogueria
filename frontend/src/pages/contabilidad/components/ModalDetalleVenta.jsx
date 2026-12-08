import { FileText, Package, Printer, Trash2, Loader2 } from 'lucide-react'
import Modal from '../../../components/ui/Modal'
import Button from '../../../components/ui/Button'
import Badge from '../../../components/ui/Badge'

const formateador = new Intl.NumberFormat('es-CO')

export default function ModalDetalleVenta({
  ventaSeleccionada,
  setVentaSeleccionada,
  cargandoDetalle = false,
  procesandoAccion = false,
  reimprimirFactura,
  eliminarItemFactura,
  anularVenta,
  imprimiendo
}) {
  if (!ventaSeleccionada) return null

  return (
    <Modal
      abierto={Boolean(ventaSeleccionada)}
      onCerrar={() => setVentaSeleccionada(null)}
      title={`Detalle de Factura #${ventaSeleccionada.id.toString().padStart(5, '0')}`}
      subtitle={ventaSeleccionada.fecha_formateada}
      icon={FileText}
      size="2xl"
      bodyClassName="p-0"
      bloquearCierre={procesandoAccion}
      footer={
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap gap-2 items-center">
            <Button
              variant="slate"
              size="sm"
              icon={Printer}
              cargando={imprimiendo}
              disabled={cargandoDetalle || procesandoAccion}
              onClick={() => reimprimirFactura(ventaSeleccionada)}
            >
              Imprimir Factura
            </Button>
            <Button
              variant="dangerSoft"
              size="sm"
              icon={Trash2}
              disabled={procesandoAccion}
              onClick={() => anularVenta(ventaSeleccionada.id)}
            >
              Anular Factura Completa
            </Button>
          </div>

          <div className="text-right space-y-1 min-w-[200px] ml-auto">
            <div className="flex justify-between items-center gap-4 text-slate-600 font-medium text-sm">
              <span>Ganancia Neta:</span>
              <span className="text-green-600 font-bold">
                ${formateador.format(parseFloat(ventaSeleccionada.ganancia_neta || 0))}
              </span>
            </div>
            <div className="flex justify-between items-center gap-4 text-lg font-extrabold text-slate-800 border-t pt-1 border-slate-200">
              <span>Total Pagado:</span>
              <span className="text-[#2C46AF]">
                ${formateador.format(parseFloat(ventaSeleccionada.total || 0))}
              </span>
            </div>
          </div>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
            <tr>
              <th className="p-3.5 text-slate-500 font-bold text-xs uppercase">Producto</th>
              <th className="p-3.5 text-slate-500 font-bold text-xs uppercase text-center">
                Formato
              </th>
              <th className="p-3.5 text-slate-500 font-bold text-xs uppercase text-center">
                Cant.
              </th>
              <th className="p-3.5 text-slate-500 font-bold text-xs uppercase text-right">
                Precio Und.
              </th>
              <th className="p-3.5 text-slate-500 font-bold text-xs uppercase text-right">
                Subtotal
              </th>
              <th className="p-3.5 text-slate-500 font-bold text-xs uppercase text-center">
                Acción
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cargandoDetalle ? (
              <tr>
                <td colSpan="6" className="p-10 text-center text-slate-500 font-medium">
                  <div className="inline-flex items-center gap-2 text-[#2C46AF]">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Cargando productos de la factura...</span>
                  </div>
                </td>
              </tr>
            ) : ventaSeleccionada.detalles && ventaSeleccionada.detalles.length > 0 ? (
              ventaSeleccionada.detalles.map((detalle, index) => {
                const precio =
                  detalle.precio_unitario_aplicado ||
                  detalle.precio_unitario ||
                  detalle.precio ||
                  detalle.precio_venta ||
                  0
                const subtotal = detalle.subtotal || precio * (detalle.cantidad || 1) || 0
                const formato =
                  detalle.tipo_unidad || detalle.formato || detalle.presentacion || 'UND'
                const cantidad = detalle.cantidad || 1

                return (
                  <tr
                    key={detalle.id || index}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="p-3.5 font-bold text-slate-800 text-sm">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-[#2C46AF] shrink-0" />
                        <span>{detalle.producto_nombre}</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-center">
                      <Badge variant="blue">{formato}</Badge>
                    </td>
                    <td className="p-3.5 text-center font-bold text-slate-700 text-sm">
                      {cantidad}
                    </td>
                    <td className="p-3.5 text-right text-slate-600 font-medium text-sm whitespace-nowrap">
                      ${formateador.format(parseFloat(precio))}
                    </td>
                    <td className="p-3.5 text-right font-bold text-slate-800 text-sm whitespace-nowrap">
                      ${formateador.format(parseFloat(subtotal))}
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        type="button"
                        disabled={procesandoAccion}
                        onClick={() =>
                          eliminarItemFactura(detalle.id, detalle.producto_nombre)
                        }
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                        title="Devolver este producto al inventario"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500 italic text-sm">
                  Los detalles de esta factura no están disponibles en la base de datos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}
