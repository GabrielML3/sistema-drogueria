import { Plus, Edit, Trash2, Search, AlertTriangle, Calculator, PackageSearch, CheckCircle2 } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { TableRowsSkeleton } from '../../components/ui/Skeletons'
import ModalProducto from './components/ModalProducto'
import { useInventario } from './hooks/useInventario'

const formateador = new Intl.NumberFormat('es-CO')

export default function Inventario() {
  const {
    categorias,
    categoriasMap,
    cargando,
    guardando,
    guardandoCategoria,
    eliminandoId,
    busqueda,
    setBusqueda,
    modalAbierto,
    setModalAbierto,
    editandoId,
    filtroBajoStock,
    setFiltroBajoStock,
    totalBajoStock,
    totalProductos,
    formData,
    erroresForm,
    productosFiltrados,
    handleChange,
    abrirModalCrear,
    abrirModalEditar,
    crearCategoria,
    guardarProducto,
    eliminarProducto,
    calcularValorInventario
  } = useInventario()

  return (
    <div className="flex flex-col h-full bg-slate-100 p-5 lg:p-6 overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-4 shrink-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-800 tracking-tight">
            Inventario
          </h1>
          <p className="text-sm text-slate-500">
            Gestiona medicamentos, categorías, precios y existencias físicas
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={calcularValorInventario} icon={Calculator}>
            Calcular Inversión
          </Button>
          <Button onClick={abrirModalCrear} icon={Plus}>
            Nuevo Producto
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col flex-1 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between bg-slate-50/70">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
            <Input
              placeholder="Buscar por nombre, categoría o código de barras..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              icon={Search}
              className="flex-1 min-w-[220px] max-w-md"
            />

            <button
              type="button"
              onClick={() => setFiltroBajoStock(!filtroBajoStock)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer border ${
                filtroBajoStock
                  ? 'bg-red-50 text-red-700 border-red-300 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <AlertTriangle
                className={`w-4 h-4 ${
                  filtroBajoStock ? 'text-red-600 animate-pulse' : 'text-slate-400'
                }`}
              />
              <span>{filtroBajoStock ? 'Mostrando Recompras' : 'Ver Bajo Stock'}</span>
              {totalBajoStock > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    filtroBajoStock
                      ? 'bg-red-600 text-white'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {totalBajoStock}
                </span>
              )}
            </button>
          </div>

          {!cargando && (
            <div className="text-xs sm:text-sm text-slate-500 font-medium whitespace-nowrap">
              Mostrando <span className="font-bold text-slate-700">{productosFiltrados.length}</span>{' '}
              de <span className="font-bold text-slate-700">{totalProductos}</span> productos
            </div>
          )}
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white sticky top-0 shadow-xs z-10 border-b border-slate-200">
              <tr>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  Cód. Barras
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  Producto / Categoría
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold text-center">
                  Presentación
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold text-right">
                  Precios Venta
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold text-center">
                  Stock Físico
                </th>
                <th className="p-3.5 lg:p-4 text-xs uppercase tracking-wider text-slate-500 font-bold text-center">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cargando ? (
                <TableRowsSkeleton rows={7} cols={6} />
              ) : productosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-4">
                    <EmptyState
                      icon={filtroBajoStock ? CheckCircle2 : PackageSearch}
                      title={
                        filtroBajoStock
                          ? 'El inventario se encuentra estable'
                          : 'No se encontraron productos'
                      }
                      description={
                        filtroBajoStock
                          ? 'No hay medicamentos por debajo del stock mínimo de alerta.'
                          : busqueda
                          ? `No hay coincidencias para "${busqueda}".`
                          : 'Registra tu primer medicamento usando el botón "Nuevo Producto".'
                      }
                      action={
                        !filtroBajoStock && !busqueda ? (
                          <Button onClick={abrirModalCrear} icon={Plus} size="sm">
                            Nuevo Producto
                          </Button>
                        ) : null
                      }
                    />
                  </td>
                </tr>
              ) : (
                productosFiltrados.map((prod) => {
                  const enAlerta = prod.stock_actual_unidades <= prod.stock_minimo_alerta
                  const categoriaNombre = categoriasMap.get(prod.categoria)
                  const precioCaja = parseFloat(prod.precio_venta_caja || 0)
                  const precioUnidad = parseFloat(prod.precio_venta_unidad || 0)

                  return (
                    <tr
                      key={prod.id}
                      className="hover:bg-blue-50/40 transition-colors"
                    >
                      <td className="p-3.5 lg:p-4 text-slate-600 font-mono text-xs sm:text-sm whitespace-nowrap">
                        {prod.codigo_barras || <span className="text-slate-400 italic">Sin código</span>}
                      </td>
                      <td className="p-3.5 lg:p-4">
                        <div className="font-bold text-slate-800 text-sm sm:text-base">
                          {prod.nombre}
                        </div>
                        {categoriaNombre && (
                          <div className="text-xs text-slate-500 font-medium mt-0.5">
                            {categoriaNombre}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 lg:p-4 text-center">
                        <Badge
                          variant={
                            prod.tipo_presentacion === 'COMPLETO'
                              ? 'blue'
                              : prod.tipo_presentacion === 'CAJA_UNIDAD'
                              ? 'indigo'
                              : 'slate'
                          }
                        >
                          {prod.tipo_presentacion === 'SIMPLE'
                            ? 'UNIDAD'
                            : prod.tipo_presentacion === 'CAJA_UNIDAD'
                            ? 'CAJA / UND'
                            : 'COMPLETO'}
                        </Badge>
                      </td>
                      <td className="p-3.5 lg:p-4 text-right whitespace-nowrap">
                        <div className="text-sm font-bold text-slate-800">
                          {prod.tipo_presentacion !== 'SIMPLE' && precioCaja > 0
                            ? `Caja $${formateador.format(precioCaja)}`
                            : `Und $${formateador.format(precioUnidad)}`}
                        </div>
                        {prod.tipo_presentacion !== 'SIMPLE' && precioUnidad > 0 && (
                          <div className="text-xs text-slate-500">
                            Und ${formateador.format(precioUnidad)}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 lg:p-4 text-center whitespace-nowrap">
                        <Badge variant={enAlerta ? 'red' : 'green'}>
                          {prod.stock_actual_unidades} und.
                        </Badge>
                      </td>
                      <td className="p-3.5 lg:p-4">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => abrirModalEditar(prod)}
                            className="text-[#2C46AF] hover:text-[#1E3185] bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors cursor-pointer"
                            title="Editar producto"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={eliminandoId === prod.id}
                            onClick={() => eliminarProducto(prod.id, prod.nombre)}
                            className="text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                            title="Eliminar producto"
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

      <ModalProducto
        modalAbierto={modalAbierto}
        setModalAbierto={setModalAbierto}
        editandoId={editandoId}
        formData={formData}
        erroresForm={erroresForm}
        guardando={guardando}
        guardandoCategoria={guardandoCategoria}
        handleChange={handleChange}
        crearCategoria={crearCategoria}
        guardarProducto={guardarProducto}
        categorias={categorias}
      />
    </div>
  )
}
