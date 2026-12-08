import { useState, useEffect, useMemo, useCallback } from 'react'
import Swal from 'sweetalert2'
import clienteAxios from '../../../api/axios'

const ESTADO_INICIAL = {
  nombre: '',
  categoria: '',
  codigo_barras: '',
  tipo_presentacion: 'COMPLETO',
  precio_compra_caja: '0.00',
  precio_venta_caja: '0.00',
  precio_venta_blister: '0.00',
  precio_venta_unidad: '0.00',
  unidades_por_blister: '1',
  unidades_por_caja: '1',
  stock_actual_unidades: '0',
  stock_minimo_alerta: '5'
}

function extraerMensajeError(data) {
  if (!data) return 'No se pudo conectar con el servidor.'
  if (typeof data === 'string') return data
  if (data.error) return data.error
  if (data.detail) return data.detail

  const mensajes = []
  for (const [campo, valor] of Object.entries(data)) {
    const texto = Array.isArray(valor) ? valor.join(', ') : String(valor)
    mensajes.push(`${campo.replaceAll('_', ' ')}: ${texto}`)
  }
  return mensajes.join('\n') || 'Verifica los datos ingresados.'
}

export function useInventario() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [guardandoCategoria, setGuardandoCategoria] = useState(false)
  const [eliminandoId, setEliminandoId] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [filtroBajoStock, setFiltroBajoStock] = useState(false)
  const [formData, setFormData] = useState(ESTADO_INICIAL)
  const [erroresForm, setErroresForm] = useState({})

  useEffect(() => {
    let activo = true
    Promise.all([
      clienteAxios.get('productos/'),
      clienteAxios.get('categorias/')
    ])
      .then(([resProd, resCat]) => {
        if (!activo) return
        setProductos(Array.isArray(resProd.data) ? resProd.data : [])
        setCategorias(Array.isArray(resCat.data) ? resCat.data : [])
      })
      .catch((error) => {
        console.error('Error al cargar inventario:', error)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [])

  const categoriasMap = useMemo(() => {
    const map = new Map()
    for (let i = 0; i < categorias.length; i++) {
      map.set(categorias[i].id, categorias[i].nombre)
    }
    return map
  }, [categorias])

  const totalBajoStock = useMemo(() => {
    let count = 0
    for (let i = 0; i < productos.length; i++) {
      if (productos[i].stock_actual_unidades <= productos[i].stock_minimo_alerta) {
        count += 1
      }
    }
    return count
  }, [productos])

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim()
    return productos.filter((p) => {
      const nombreCategoria = (categoriasMap.get(p.categoria) || '').toLowerCase()
      const coincideBusqueda =
        !termino ||
        p.nombre.toLowerCase().includes(termino) ||
        (p.codigo_barras && p.codigo_barras.toLowerCase().includes(termino)) ||
        nombreCategoria.includes(termino)

      const coincideStock = filtroBajoStock
        ? p.stock_actual_unidades <= p.stock_minimo_alerta
        : true

      return coincideBusqueda && coincideStock
    })
  }, [productos, busqueda, filtroBajoStock, categoriasMap])

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErroresForm((prev) => (prev[name] ? { ...prev, [name]: '' } : prev))
  }, [])

  const abrirModalCrear = useCallback(() => {
    setEditandoId(null)
    setFormData(ESTADO_INICIAL)
    setErroresForm({})
    setModalAbierto(true)
  }, [])

  const abrirModalEditar = useCallback((prod) => {
    setEditandoId(prod.id)
    setFormData({
      nombre: prod.nombre || '',
      categoria: prod.categoria ?? '',
      codigo_barras: prod.codigo_barras || '',
      tipo_presentacion: prod.tipo_presentacion || 'COMPLETO',
      precio_compra_caja: prod.precio_compra_caja || '0.00',
      precio_venta_caja: prod.precio_venta_caja || '0.00',
      precio_venta_blister: prod.precio_venta_blister || '0.00',
      precio_venta_unidad: prod.precio_venta_unidad || '0.00',
      unidades_por_blister: (prod.unidades_por_blister ?? 1).toString(),
      unidades_por_caja: (prod.unidades_por_caja ?? 1).toString(),
      stock_actual_unidades: (prod.stock_actual_unidades ?? 0).toString(),
      stock_minimo_alerta: (prod.stock_minimo_alerta ?? 5).toString()
    })
    setErroresForm({})
    setModalAbierto(true)
  }, [])

  const validarFormulario = useCallback((datos) => {
    const errores = {}

    if (!datos.nombre || datos.nombre.trim().length < 2) {
      errores.nombre = 'Ingresa el nombre del producto (mín. 2 caracteres).'
    }

    if (!datos.categoria) {
      errores.categoria = 'Selecciona una categoría.'
    }

    const costo = parseFloat(datos.precio_compra_caja)
    if (datos.precio_compra_caja === '' || isNaN(costo) || costo < 0) {
      errores.precio_compra_caja = 'El costo de compra debe ser mayor o igual a 0.'
    }

    const precioUnidad = parseFloat(datos.precio_venta_unidad || '0')
    if (isNaN(precioUnidad) || precioUnidad < 0) {
      errores.precio_venta_unidad = 'El precio por unidad no puede ser negativo.'
    }

    if (datos.tipo_presentacion === 'SIMPLE') {
      if (isNaN(precioUnidad) || precioUnidad <= 0) {
        errores.precio_venta_unidad = 'Ingresa un precio de venta mayor a 0.'
      }
    } else {
      const udsCaja = parseInt(datos.unidades_por_caja, 10)
      if (isNaN(udsCaja) || udsCaja < 1) {
        errores.unidades_por_caja = 'Debe ser al menos 1 unidad.'
      }

      const precioCaja = parseFloat(datos.precio_venta_caja)
      if (datos.precio_venta_caja === '' || isNaN(precioCaja) || precioCaja < 0) {
        errores.precio_venta_caja = 'El precio de caja debe ser mayor o igual a 0.'
      }

      if (datos.tipo_presentacion === 'COMPLETO') {
        const udsBlister = parseInt(datos.unidades_por_blister, 10)
        if (isNaN(udsBlister) || udsBlister < 1) {
          errores.unidades_por_blister = 'Debe ser al menos 1 unidad.'
        } else if (!isNaN(udsCaja) && udsCaja < udsBlister) {
          errores.unidades_por_caja = 'No puede ser menor que las unidades por blíster.'
        }

        const precioBlister = parseFloat(datos.precio_venta_blister || '0')
        if (isNaN(precioBlister) || precioBlister < 0) {
          errores.precio_venta_blister = 'El precio de blíster no puede ser negativo.'
        }
      }
    }

    const stockActual = parseInt(datos.stock_actual_unidades, 10)
    if (datos.stock_actual_unidades === '' || isNaN(stockActual) || stockActual < 0) {
      errores.stock_actual_unidades = 'El stock actual no puede ser negativo.'
    }

    const stockMinimo = parseInt(datos.stock_minimo_alerta, 10)
    if (datos.stock_minimo_alerta === '' || isNaN(stockMinimo) || stockMinimo < 0) {
      errores.stock_minimo_alerta = 'El stock mínimo no puede ser negativo.'
    }

    return errores
  }, [])

  const crearCategoria = useCallback(
    async (nombreRaw) => {
      const nombre = (nombreRaw || '').trim()
      if (nombre.length < 2) {
        return { ok: false, error: 'Escribe un nombre válido (mín. 2 caracteres).' }
      }

      const existente = categorias.find(
        (c) => c.nombre.toLowerCase() === nombre.toLowerCase()
      )
      if (existente) {
        setFormData((prev) => ({ ...prev, categoria: existente.id }))
        setErroresForm((prev) => ({ ...prev, categoria: '' }))
        return { ok: true, categoria: existente, duplicada: true }
      }

      setGuardandoCategoria(true)
      try {
        const res = await clienteAxios.post('categorias/', { nombre })
        const nueva = res.data
        setCategorias((prev) =>
          [...prev, nueva].sort((a, b) => a.nombre.localeCompare(b.nombre))
        )
        setFormData((prev) => ({ ...prev, categoria: nueva.id }))
        setErroresForm((prev) => ({ ...prev, categoria: '' }))
        return { ok: true, categoria: nueva }
      } catch (error) {
        return {
          ok: false,
          error: extraerMensajeError(error.response?.data)
        }
      } finally {
        setGuardandoCategoria(false)
      }
    },
    [categorias]
  )

  const guardarProducto = useCallback(
    async (e) => {
      e.preventDefault()
      if (guardando) return

      const errores = validarFormulario(formData)
      if (Object.keys(errores).length > 0) {
        setErroresForm(errores)
        return
      }

      const payload = {
        ...formData,
        nombre: formData.nombre.trim(),
        codigo_barras: formData.codigo_barras.trim() || null,
        precio_compra_caja: formData.precio_compra_caja || '0.00',
        precio_venta_caja: formData.precio_venta_caja || '0.00',
        precio_venta_blister: formData.precio_venta_blister || '0.00',
        precio_venta_unidad: formData.precio_venta_unidad || '0.00',
        stock_actual_unidades:
          formData.stock_actual_unidades !== '' ? formData.stock_actual_unidades : '0',
        stock_minimo_alerta:
          formData.stock_minimo_alerta !== '' ? formData.stock_minimo_alerta : '5'
      }

      if (payload.tipo_presentacion === 'SIMPLE') {
        payload.unidades_por_caja = '1'
        payload.unidades_por_blister = '1'
        payload.precio_venta_caja = '0.00'
        payload.precio_venta_blister = '0.00'
      } else if (payload.tipo_presentacion === 'CAJA_UNIDAD') {
        payload.unidades_por_blister = '1'
        payload.precio_venta_blister = '0.00'
      }

      setGuardando(true)
      try {
        if (editandoId) {
          const res = await clienteAxios.put(`productos/${editandoId}/`, payload)
          const actualizado = res.data
          setProductos((prev) =>
            prev.map((p) => (p.id === actualizado.id ? actualizado : p))
          )
        } else {
          const res = await clienteAxios.post('productos/', payload)
          const creado = res.data
          setProductos((prev) => [creado, ...prev])
        }

        setModalAbierto(false)
        Swal.fire({
          title: 'Operación Exitosa',
          text: editandoId ? 'Producto y stock actualizados' : 'Producto creado correctamente',
          icon: 'success',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        })
      } catch (error) {
        const dataErr = error.response?.data
        if (dataErr && typeof dataErr === 'object' && !Array.isArray(dataErr)) {
          const erroresServidor = {}
          for (const [campo, val] of Object.entries(dataErr)) {
            erroresServidor[campo] = Array.isArray(val) ? val.join(', ') : String(val)
          }
          setErroresForm((prev) => ({ ...prev, ...erroresServidor }))
        }
        Swal.fire({
          title: 'Error al guardar',
          text: extraerMensajeError(dataErr),
          icon: 'error',
          confirmButtonColor: '#2C46AF'
        })
      } finally {
        setGuardando(false)
      }
    },
    [editandoId, formData, guardando, validarFormulario]
  )

  const eliminarProducto = useCallback(
    async (id, nombre) => {
      if (eliminandoId) return

      const result = await Swal.fire({
        title: '¿Eliminar producto?',
        text: `Vas a eliminar permanentemente: ${nombre}`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      })

      if (!result.isConfirmed) return

      setEliminandoId(id)
      try {
        await clienteAxios.delete(`productos/${id}/`)
        setProductos((prev) => prev.filter((p) => p.id !== id))
        Swal.fire({
          title: 'Producto eliminado',
          text: `"${nombre}" fue borrado del inventario.`,
          icon: 'success',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        })
      } catch (error) {
        const status = error.response?.status
        if (status === 500 || status === 400 || status === 403) {
          Swal.fire(
            'Acción Denegada',
            'No puedes eliminar un producto que ya tiene ventas o deudas registradas porque afectaría la contabilidad. Si ya no lo vendes, edítalo y pon su stock en 0.',
            'error'
          )
        } else {
          Swal.fire('Error', 'Problema de conexión al eliminar el producto.', 'error')
        }
      } finally {
        setEliminandoId(null)
      }
    },
    [eliminandoId]
  )

  const calcularValorInventario = useCallback(() => {
    const totalInvertido = productos.reduce((suma, prod) => {
      const precioCompra = parseFloat(prod.precio_compra_caja) || 0
      const unidadesPorCaja = parseInt(prod.unidades_por_caja, 10) || 1
      const stockActual = parseInt(prod.stock_actual_unidades, 10) || 0

      const costoPorUnidad = unidadesPorCaja > 0 ? precioCompra / unidadesPorCaja : 0
      return suma + costoPorUnidad * stockActual
    }, 0)

    Swal.fire({
      title: 'Capital en Inventario',
      html: `
        <p class="text-gray-600 mb-2">El dinero total invertido en la mercancía física actual es de:</p>
        <h2 class="text-4xl font-bold text-[#2C46AF] mt-4 mb-2">$${totalInvertido.toLocaleString('es-CO')}</h2>
      `,
      icon: 'info',
      confirmButtonColor: '#2C46AF',
      confirmButtonText: 'Entendido'
    })
  }, [productos])

  return {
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
    totalProductos: productos.length,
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
  }
}
