import { useState, useEffect } from 'react'
import { UserPlus, Users, HandCoins, Loader2, AlertCircle } from 'lucide-react'
import clienteAxios from '../../../api/axios'
import Modal from '../../../components/ui/Modal'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'

const formateador = new Intl.NumberFormat('es-CO')

function FormularioFiarVenta({ onCerrar, onConfirmarFiado, totalPagar, cargando }) {
  const [modoCliente, setModoCliente] = useState('EXISTENTE')
  const [clientes, setClientes] = useState([])
  const [cargandoClientes, setCargandoClientes] = useState(true)
  const [clienteId, setClienteId] = useState('')
  const [nuevoNombre, setNuevoNombre] = useState('')
  const [nuevoTelefono, setNuevoTelefono] = useState('')
  const [abonoInicial, setAbonoInicial] = useState('')
  const [errores, setErrores] = useState({})

  useEffect(() => {
    let activo = true

    clienteAxios
      .get('clientes-deudores/')
      .then((res) => {
        if (!activo) return
        const lista = Array.isArray(res.data) ? res.data : []
        setClientes(lista)
        if (lista.length > 0) {
          setClienteId(String(lista[0].id))
          setModoCliente('EXISTENTE')
        } else {
          setClienteId('')
          setModoCliente('NUEVO')
        }
      })
      .catch((error) => {
        console.error('Error al cargar clientes deudores:', error)
      })
      .finally(() => {
        if (activo) setCargandoClientes(false)
      })

    return () => {
      activo = false
    }
  }, [])

  const validar = () => {
    const nuevosErrores = {}

    if (modoCliente === 'EXISTENTE') {
      if (!clienteId || clientes.length === 0) {
        nuevosErrores.clienteId = 'Debes seleccionar un cliente registrado o crear uno nuevo.'
      }
    } else if (nuevoNombre.trim().length < 2) {
      nuevosErrores.nuevoNombre = 'Ingresa el nombre completo del deudor (mín. 2 caracteres).'
    }

    if (abonoInicial !== '') {
      const abonoNum = parseFloat(abonoInicial)
      if (isNaN(abonoNum) || abonoNum < 0) {
        nuevosErrores.abonoInicial = 'El abono inicial no puede ser negativo.'
      } else if (abonoNum >= totalPagar) {
        nuevosErrores.abonoInicial =
          'El abono debe ser menor al total. Si paga todo hoy, usa "Cobrar Venta".'
      }
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (cargando || !validar()) return

    onConfirmarFiado({
      cliente_id: modoCliente === 'EXISTENTE' ? Number(clienteId) : null,
      nuevo_cliente_nombre: modoCliente === 'NUEVO' ? nuevoNombre.trim() : '',
      nuevo_cliente_telefono: modoCliente === 'NUEVO' ? nuevoTelefono.trim() : '',
      abono_inicial: abonoInicial ? parseFloat(abonoInicial) : 0
    })
  }

  const abonoNum = Math.max(0, parseFloat(abonoInicial) || 0)
  const saldoRestante = Math.max(0, totalPagar - abonoNum)

  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      title="Enviar Carrito a Deudas (Fiar)"
      subtitle="El stock se descontará ahora y el ingreso entrará a Contabilidad al saldar la cuenta"
      icon={HandCoins}
      headerVariant="dark"
      size="md"
      bloquearCierre={cargando}
      footer={
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onCerrar} disabled={cargando}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="formFiarVenta"
            variant="amber"
            cargando={cargando}
            disabled={cargandoClientes || (modoCliente === 'EXISTENTE' && clientes.length === 0)}
          >
            Confirmar Fiado
          </Button>
        </div>
      }
    >
      <form id="formFiarVenta" onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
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
            Deudor Existente
          </button>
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
            Nuevo Deudor
          </button>
        </div>

        {modoCliente === 'EXISTENTE' ? (
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
              Seleccionar Cliente <span className="text-red-500">*</span>
            </label>
            {cargandoClientes ? (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500 font-medium">
                <Loader2 className="w-4 h-4 animate-spin text-[#2C46AF]" />
                Cargando clientes registrados...
              </div>
            ) : clientes.length === 0 ? (
              <div className="text-xs sm:text-sm text-amber-800 bg-amber-50 p-3 rounded-lg border border-amber-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  No hay deudores registrados aún.{' '}
                  <button
                    type="button"
                    onClick={() => setModoCliente('NUEVO')}
                    className="underline font-bold hover:text-amber-950 cursor-pointer"
                  >
                    Crear nuevo deudor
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
              label="Nombre Completo del Deudor"
              name="nuevo_nombre"
              required
              autoFocus
              placeholder="Ej: Don Pedro Pérez"
              value={nuevoNombre}
              error={errores.nuevoNombre}
              onChange={(e) => {
                setNuevoNombre(e.target.value)
                setErrores((prev) => ({ ...prev, nuevoNombre: '' }))
              }}
            />
            <Input
              label="Teléfono / Celular (Opcional)"
              name="nuevo_telefono"
              placeholder="Ej: 320 000 0000"
              value={nuevoTelefono}
              onChange={(e) => setNuevoTelefono(e.target.value)}
            />
          </div>
        )}

        <Input
          label="¿Deja algún abono inicial hoy? (Opcional)"
          name="abono_inicial"
          type="number"
          min="0"
          step="any"
          placeholder="0"
          value={abonoInicial}
          error={errores.abonoInicial}
          inputClassName="font-bold"
          onChange={(e) => {
            setAbonoInicial(e.target.value)
            setErrores((prev) => ({ ...prev, abonoInicial: '' }))
          }}
        />

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Total Productos:</span>
            <span className="font-bold text-slate-800">${formateador.format(totalPagar)}</span>
          </div>
          {abonoNum > 0 && abonoNum < totalPagar && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Abono Hoy:</span>
              <span className="font-bold">- ${formateador.format(abonoNum)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-extrabold text-amber-700 border-t border-slate-200 pt-2 mt-1">
            <span>Saldo a Fiar:</span>
            <span>${formateador.format(saldoRestante)}</span>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default function ModalFiarVenta({
  abierto,
  onCerrar,
  onConfirmarFiado,
  totalPagar,
  cargando
}) {
  if (!abierto) return null

  return (
    <FormularioFiarVenta
      onCerrar={onCerrar}
      onConfirmarFiado={onConfirmarFiado}
      totalPagar={totalPagar}
      cargando={cargando}
    />
  )
}
