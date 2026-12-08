import { useState } from 'react'
import { Package, Layers, Barcode, AlertTriangle, FolderPlus, Check, X } from 'lucide-react'
import Modal from '../../../components/ui/Modal'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'

export default function ModalProducto({
  modalAbierto,
  setModalAbierto,
  editandoId,
  formData,
  erroresForm = {},
  guardando = false,
  guardandoCategoria = false,
  handleChange,
  crearCategoria,
  guardarProducto,
  categorias
}) {
  const [mostrandoNuevaCat, setMostrandoNuevaCat] = useState(false)
  const [nombreNuevaCat, setNombreNuevaCat] = useState('')
  const [errorNuevaCat, setErrorNuevaCat] = useState('')

  const handleCerrar = () => {
    setMostrandoNuevaCat(false)
    setNombreNuevaCat('')
    setErrorNuevaCat('')
    setModalAbierto(false)
  }

  const handleCrearCategoria = async () => {
    if (guardandoCategoria) return
    setErrorNuevaCat('')
    const res = await crearCategoria(nombreNuevaCat)
    if (res.ok) {
      setNombreNuevaCat('')
      setMostrandoNuevaCat(false)
    } else {
      setErrorNuevaCat(res.error || 'No se pudo crear la categoría.')
    }
  }

  return (
    <Modal
      abierto={modalAbierto}
      onCerrar={handleCerrar}
      title={editandoId ? 'Modificar Producto' : 'Registrar Nuevo Producto'}
      subtitle="Define presentaciones, precios de compra/venta y control de existencias"
      icon={Package}
      size="4xl"
      bloquearCierre={guardando}
      footer={
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={handleCerrar} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" form="formProducto" variant="primary" cargando={guardando}>
            {editandoId ? 'Actualizar Cambios' : 'Guardar Producto'}
          </Button>
        </div>
      }
    >
      <form
        id="formProducto"
        onSubmit={guardarProducto}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200 pb-2">
            Información Principal
          </h3>

          <Input
            required
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            error={erroresForm.nombre}
            label="Nombre del Producto"
            placeholder="Ej. Acetaminofén 500mg"
            autoFocus
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
                  Categoría <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMostrandoNuevaCat((prev) => !prev)
                    setErrorNuevaCat('')
                  }}
                  className="text-xs font-bold text-[#2C46AF] hover:text-[#1E3185] inline-flex items-center gap-1 cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  {mostrandoNuevaCat ? 'Cerrar' : 'Nueva'}
                </button>
              </div>

              <select
                required
                name="categoria"
                value={formData.categoria}
                onChange={handleChange}
                className={`w-full p-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 bg-white text-slate-800 ${
                  erroresForm.categoria
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-[#2C46AF] focus:ring-[#2C46AF]/20'
                }`}
              >
                <option value="">- Seleccione -</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
              {erroresForm.categoria && (
                <p className="mt-1 text-xs font-medium text-red-600">{erroresForm.categoria}</p>
              )}

              {mostrandoNuevaCat && (
                <div className="mt-2 p-2.5 rounded-lg bg-blue-50/70 border border-blue-200 space-y-2">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={nombreNuevaCat}
                      onChange={(e) => {
                        setNombreNuevaCat(e.target.value)
                        setErrorNuevaCat('')
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleCrearCategoria()
                        }
                      }}
                      placeholder="Nombre de categoría..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-blue-300 rounded-md bg-white focus:outline-none focus:border-[#2C46AF]"
                    />
                    <Button
                      size="xs"
                      variant="primary"
                      cargando={guardandoCategoria}
                      onClick={handleCrearCategoria}
                      title="Guardar categoría"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="xs"
                      variant="secondary"
                      disabled={guardandoCategoria}
                      onClick={() => {
                        setMostrandoNuevaCat(false)
                        setNombreNuevaCat('')
                        setErrorNuevaCat('')
                      }}
                      title="Cancelar"
                    >
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  {errorNuevaCat && (
                    <p className="text-xs font-medium text-red-600">{errorNuevaCat}</p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-[#2C46AF] flex items-center gap-1 mb-1.5">
                <Layers className="w-3.5 h-3.5" />
                Presentación <span className="text-red-500">*</span>
              </label>
              <select
                required
                name="tipo_presentacion"
                value={formData.tipo_presentacion}
                onChange={handleChange}
                className="w-full p-2.5 text-sm border border-[#2C46AF]/50 rounded-lg bg-blue-50/60 focus:outline-none focus:border-[#1E3185] focus:ring-2 focus:ring-[#2C46AF]/20 font-semibold text-[#1E3185]"
              >
                <option value="SIMPLE">Unidad Simple</option>
                <option value="CAJA_UNIDAD">Caja y Unidad</option>
                <option value="COMPLETO">Pastillas (Caja, Blíster, Und)</option>
              </select>
            </div>
          </div>

          <Input
            name="codigo_barras"
            value={formData.codigo_barras}
            onChange={handleChange}
            error={erroresForm.codigo_barras}
            label="Código de Barras (Opcional)"
            icon={Barcode}
            placeholder="Escanea o escribe el código..."
          />

          {formData.tipo_presentacion !== 'SIMPLE' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              {formData.tipo_presentacion === 'COMPLETO' && (
                <Input
                  required
                  type="number"
                  min="1"
                  name="unidades_por_blister"
                  value={formData.unidades_por_blister}
                  onChange={handleChange}
                  error={erroresForm.unidades_por_blister}
                  label="Unidades x Blíster"
                />
              )}
              <Input
                required
                type="number"
                min="1"
                name="unidades_por_caja"
                value={formData.unidades_por_caja}
                onChange={handleChange}
                error={erroresForm.unidades_por_caja}
                label="Unidades x Caja"
              />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200 pb-2">
            Finanzas y Stock
          </h3>

          <Input
            required
            type="number"
            min="0"
            step="0.01"
            name="precio_compra_caja"
            value={formData.precio_compra_caja}
            onChange={handleChange}
            error={erroresForm.precio_compra_caja}
            label={`Costo Compra ${
              formData.tipo_presentacion === 'SIMPLE' ? '(Unidad)' : '(Caja)'
            }`}
          />

          <div
            className={`grid gap-3 ${
              formData.tipo_presentacion === 'COMPLETO'
                ? 'grid-cols-1 sm:grid-cols-3'
                : formData.tipo_presentacion === 'CAJA_UNIDAD'
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1'
            }`}
          >
            {formData.tipo_presentacion !== 'SIMPLE' && (
              <Input
                required
                type="number"
                min="0"
                step="0.01"
                name="precio_venta_caja"
                value={formData.precio_venta_caja}
                onChange={handleChange}
                error={erroresForm.precio_venta_caja}
                label="P. Venta Caja"
              />
            )}
            {formData.tipo_presentacion === 'COMPLETO' && (
              <Input
                type="number"
                min="0"
                step="0.01"
                name="precio_venta_blister"
                value={formData.precio_venta_blister}
                onChange={handleChange}
                error={erroresForm.precio_venta_blister}
                label="P. Venta Blíster"
              />
            )}
            <Input
              required={formData.tipo_presentacion === 'SIMPLE'}
              type="number"
              min="0"
              step="0.01"
              name="precio_venta_unidad"
              value={formData.precio_venta_unidad}
              onChange={handleChange}
              error={erroresForm.precio_venta_unidad}
              label="P. Venta Unidad"
            />
          </div>

          <div className="bg-amber-50/80 p-4 rounded-xl border border-amber-200">
            <h4 className="text-xs font-bold uppercase tracking-wide text-amber-800 flex items-center gap-1.5 mb-3">
              <AlertTriangle className="w-4 h-4" />
              Control Físico (en unidades mínimas)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                required
                type="number"
                min="0"
                name="stock_actual_unidades"
                value={formData.stock_actual_unidades}
                onChange={handleChange}
                error={erroresForm.stock_actual_unidades}
                label="Stock Actual"
              />
              <Input
                required
                type="number"
                min="0"
                name="stock_minimo_alerta"
                value={formData.stock_minimo_alerta}
                onChange={handleChange}
                error={erroresForm.stock_minimo_alerta}
                label="Stock Mínimo Alerta"
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  )
}
