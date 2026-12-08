import { useState } from 'react'
import { BookOpen, Users, UserPlus, AlertCircle } from 'lucide-react'
import Modal from '../../../components/ui/Modal'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'

function FormularioDeudaManual({ onCerrar, clientes, guardando, onGuardar }) {
  const tieneClientes = clientes.length > 0
  const [modoCliente, setModoCliente] = useState(tieneClientes ? 'EXISTENTE' : 'NUEVO')
  const [clienteId, setClienteId] = useState(tieneClientes ? String(clientes[0].id) : '')
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [nuevoTelefono, setNuevoTelefono] = useState('')
  const [montoManual, setMontoManual] = useState('')
  const [descripcionManual, setDescripcionManual] = useState('')
  const [errores, setErrores] = useState({})

  const validar = () => {
    const nuevos = {}

    if (modoCliente === 'EXISTENTE') {
      if (!clienteId || clientes.length === 0) {
        nuevos.clienteId = 'Selecciona un cliente o cambia a "Nueva Persona".'
      }
    } else if (nuevoNombre.trim().length < 2) {
      nuevos.nuevoNombre = 'Ingresa el nombre de la persona (mín. 2 caracteres).'
    }

    const montoNum = parseFloat(montoManual)
    if (!montoManual || isNaN(montoNum) || montoNum <= 0) {
      nuevos.montoManual = 'Ingresa un monto válido mayor a $0.'
    }

    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (guardando || !validar()) return

    const exito = await onGuardar({
      cliente_id: modoCliente === 'EXISTENTE' ? Number(clienteId) : null,
      nuevo_cliente_nombre: modoCliente === 'NUEVO' ? nuevoNombre.trim() : '',
      nuevo_cliente_telefono: modoCliente === 'NUEVO' ? nuevoTelefono.trim() : '',
      monto: parseFloat(montoManual),
      descripcion: descripcionManual.trim() || 'Saldo pendiente de compra'
    })

    if (exito) {
      onCerrar()
    }
  }

  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      title="Registrar Saldo Pendiente Manual"
      subtitle="Registro representativo sin duplicar ingresos en Contabilidad"
      icon={BookOpen}
      headerVariant="dark"
      size="md"
      bloquearCierre={guardando}
      footer={
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onCerrar} disabled={guardando}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="formDeudaManual"
            variant="primary"
            cargando={guardando}
            disabled={modoCliente === 'EXISTENTE' && clientes.length === 0}
          >
            Guardar Deuda
          </Button>
        </div>
      }
    >
      <form id="formDeudaManual" onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl text-xs text-blue-900 leading-relaxed">
          Usa esta opción cuando ya registraste la venta completa en Caja (ej. $20.000), pero el
          cliente quedó debiendo un excedente (ej. $2.000).{' '}
          <strong>No duplicará ingresos en Contabilidad.</strong>
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setModoCliente('NUEVO')
              setErrores((prev) => ({ ...prev, clienteId: '', nuevoNombre: '' }))
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              modoCliente === 'NUEVO'
                ? 'bg-[#2C46AF] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            Nueva Persona
          </button>
          <button
            type="button"
            onClick={() => {
              setModoCliente('EXISTENTE')
              setErrores((prev) => ({ ...prev, clienteId: '', nuevoNombre: '' }))
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              modoCliente === 'EXISTENTE'
                ? 'bg-[#2C46AF] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            Cliente Existente
          </button>
        </div>

        {modoCliente === 'EXISTENTE' ? (
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
              Seleccionar Persona <span className="text-red-500">*</span>
            </label>
            {clientes.length === 0 ? (
              <div className="text-xs sm:text-sm text-amber-800 bg-amber-50 p-3 rounded-lg border border-amber-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  No hay clientes registrados.{' '}
                  <button
                    type="button"
                    onClick={() => setModoCliente('NUEVO')}
                    className="underline font-bold cursor-pointer"
                  >
                    Crear nueva persona
                  </button>
                </div>
              </div>
            ) : (
              <select
                value={clienteId}
                onChange={(e) => {
                  setClienteId(e.target.value)
                  setErrores((prev) => ({ ...prev, clienteId: '' }))
                }}
                className="w-full p-2.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold text-slate-800 focus:outline-none focus:border-[#2C46AF] focus:ring-2 focus:ring-[#2C46AF]/20"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} {c.telefono ? `- (${c.telefono})` : ''}
                  </option>
                ))}
              </select>
            )}
            {errores.clienteId && (
              <p className="mt-1 text-xs font-medium text-red-600">{errores.clienteId}</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <Input
              label="Nombre de la Persona"
              name="nuevo_nombre_manual"
              required
              autoFocus
              placeholder="Ej: Señora María"
              value={nuevoNombre}
              error={errores.nuevoNombre}
              onChange={(e) => {
                setNuevoNombre(e.target.value)
                setErrores((prev) => ({ ...prev, nuevoNombre: '' }))
              }}
            />
            <Input
              label="Teléfono (Opcional)"
              name="nuevo_telefono_manual"
              placeholder="Ej: 310 000 0000"
              value={nuevoTelefono}
              onChange={(e) => setNuevoTelefono(e.target.value)}
            />
          </div>
        )}

        <Input
          label="Valor que quedó debiendo ($)"
          name="monto_manual"
          type="number"
          required
          min="1"
          step="any"
          placeholder="Ej: 2000"
          value={montoManual}
          error={errores.montoManual}
          inputClassName="font-bold"
          onChange={(e) => {
            setMontoManual(e.target.value)
            setErrores((prev) => ({ ...prev, montoManual: '' }))
          }}
        />

        <Input
          label="Nota / Concepto (Opcional)"
          name="descripcion_manual"
          placeholder="Ej: Restante de compra de $20.000 (dio $18.000)"
          value={descripcionManual}
          onChange={(e) => setDescripcionManual(e.target.value)}
        />
      </form>
    </Modal>
  )
}

export default function ModalDeudaManual({
  abierto,
  onCerrar,
  clientes = [],
  guardando = false,
  onGuardar
}) {
  if (!abierto) return null

  return (
    <FormularioDeudaManual
      onCerrar={onCerrar}
      clientes={clientes}
      guardando={guardando}
      onGuardar={onGuardar}
    />
  )
}
