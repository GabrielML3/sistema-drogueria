import { useState, useEffect, useCallback, useRef } from 'react'
import Swal from 'sweetalert2'
import clienteAxios from '../../../api/axios'
import { imprimirTicket } from '../../../services/printerService'

function obtenerFechaLocalISO() {
  const hoy = new Date()
  const anio = hoy.getFullYear()
  const mes = String(hoy.getMonth() + 1).padStart(2, '0')
  const dia = String(hoy.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

export function useContabilidad() {
  const [ventas, setVentas] = useState([])
  const [resumen, setResumen] = useState({
    totalIngresos: 0,
    totalGanancia: 0,
    margenGanancia: 0,
    totalVentas: 0
  })
  const [paginacion, setPaginacion] = useState({
    page: 1,
    pageSize: 25,
    totalPages: 1,
    count: 0,
    hasNext: false,
    hasPrevious: false
  })

  const [cargandoInicial, setCargandoInicial] = useState(true)
  const [cargandoTabla, setCargandoTabla] = useState(false)
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null)
  const [cargandoDetalle, setCargandoDetalle] = useState(false)
  const [tipoFiltro, setTipoFiltroState] = useState('HOY')
  const [fechaInicio, setFechaInicioState] = useState('')
  const [fechaFin, setFechaFinState] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [imprimiendo, setImprimiendo] = useState(false)
  const [procesandoAccion, setProcesandoAccion] = useState(false)

  const detallesCacheRef = useRef(new Map())
  const detalleRequestIdRef = useRef(0)
  const ventaSeleccionadaRef = useRef(null)

  useEffect(() => {
    ventaSeleccionadaRef.current = ventaSeleccionada
  }, [ventaSeleccionada])

  const ejecutarCargaVentas = useCallback(async (signal) => {
    if (tipoFiltro === 'FECHA_EXACTA' && !fechaInicio) return
    if (tipoFiltro === 'RANGO' && (!fechaInicio || !fechaFin)) return

    try {
      const params = {
        filtro: tipoFiltro,
        page,
        page_size: pageSize
      }

      if (tipoFiltro === 'FECHA_EXACTA') {
        params.fecha_inicio = fechaInicio
      } else if (tipoFiltro === 'RANGO') {
        params.fecha_inicio = fechaInicio
        params.fecha_fin = fechaFin
      }

      const res = await clienteAxios.get('ventas/', { params, signal })
      const data = res.data || {}

      setVentas(Array.isArray(data.results) ? data.results : [])

      const resResumen = data.resumen || {}
      setResumen({
        totalIngresos: Number(resResumen.total_ingresos || 0),
        totalGanancia: Number(resResumen.total_ganancia || 0),
        margenGanancia: Number(resResumen.margen_ganancia || 0),
        totalVentas: Number(resResumen.total_ventas ?? data.count ?? 0)
      })

      const paginaServidor = Number(data.page || 1)
      setPaginacion({
        page: paginaServidor,
        pageSize: Number(data.page_size || pageSize),
        totalPages: Number(data.total_pages || 1),
        count: Number(data.count || 0),
        hasNext: Boolean(data.has_next),
        hasPrevious: Boolean(data.has_previous)
      })

      if (paginaServidor !== page) {
        setPage(paginaServidor)
      }
    } catch (error) {
      if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
        return
      }
      console.error('Error al cargar ventas:', error)
    } finally {
      if (!signal?.aborted) {
        setCargandoInicial(false)
        setCargandoTabla(false)
      }
    }
  }, [tipoFiltro, fechaInicio, fechaFin, page, pageSize])

  const cargarVentas = useCallback(async (signal) => {
    setCargandoTabla(true)
    await ejecutarCargaVentas(signal)
  }, [ejecutarCargaVentas])

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      setCargandoTabla(true)
      ejecutarCargaVentas(controller.signal)
    }, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [ejecutarCargaVentas])

  const setTipoFiltro = useCallback((nuevoFiltro) => {
    setTipoFiltroState(nuevoFiltro)
    setPage(1)

    if (nuevoFiltro === 'FECHA_EXACTA') {
      setFechaInicioState((prev) => prev || obtenerFechaLocalISO())
    } else if (nuevoFiltro === 'RANGO') {
      const hoyISO = obtenerFechaLocalISO()
      setFechaInicioState((prev) => prev || hoyISO)
      setFechaFinState((prev) => prev || hoyISO)
    }
  }, [])

  const setFechaInicio = useCallback((valor) => {
    setFechaInicioState(valor)
    setPage(1)
  }, [])

  const setFechaFin = useCallback((valor) => {
    setFechaFinState(valor)
    setPage(1)
  }, [])

  const cambiarPagina = useCallback((nuevaPagina) => {
    setPage((prev) => {
      const objetivo = Math.max(1, nuevaPagina)
      return objetivo === prev ? prev : objetivo
    })
  }, [])

  const cambiarPageSize = useCallback((nuevoTamano) => {
    setPageSize(Number(nuevoTamano))
    setPage(1)
  }, [])

  const obtenerVentaCompleta = useCallback(async (venta) => {
    if (!venta) return null
    if (Array.isArray(venta.detalles)) {
      detallesCacheRef.current.set(venta.id, venta)
      return venta
    }

    const enCache = detallesCacheRef.current.get(venta.id)
    if (enCache) {
      return enCache
    }

    const res = await clienteAxios.get(`ventas/${venta.id}/`)
    const ventaCompleta = res.data
    detallesCacheRef.current.set(venta.id, ventaCompleta)
    return ventaCompleta
  }, [])

  const abrirDetalleVenta = useCallback(async (venta) => {
    if (!venta) {
      detalleRequestIdRef.current += 1
      setVentaSeleccionada(null)
      setCargandoDetalle(false)
      return
    }

    const enCache = detallesCacheRef.current.get(venta.id)
    if (enCache) {
      setVentaSeleccionada(enCache)
      setCargandoDetalle(false)
      return
    }

    const requestId = ++detalleRequestIdRef.current
    setVentaSeleccionada(venta)
    setCargandoDetalle(true)

    try {
      const ventaCompleta = await obtenerVentaCompleta(venta)
      if (detalleRequestIdRef.current === requestId) {
        setVentaSeleccionada(ventaCompleta)
      }
    } catch (error) {
      console.error('Error al cargar detalle de venta:', error)
      if (detalleRequestIdRef.current === requestId) {
        Swal.fire({
          title: 'Error',
          text: 'No se pudieron cargar los detalles de la factura.',
          icon: 'error',
          confirmButtonColor: '#2C46AF'
        })
      }
    } finally {
      if (detalleRequestIdRef.current === requestId) {
        setCargandoDetalle(false)
      }
    }
  }, [obtenerVentaCompleta])

  const cerrarDetalleVenta = useCallback(() => {
    detalleRequestIdRef.current += 1
    setVentaSeleccionada(null)
    setCargandoDetalle(false)
  }, [])

  const reimprimirFactura = useCallback(async (venta) => {
    setImprimiendo(true)
    try {
      const ventaCompleta = await obtenerVentaCompleta(venta)
      await imprimirTicket(ventaCompleta)
      Swal.fire({
        title: '¡Factura Impresa!',
        text: `Factura #${venta.id.toString().padStart(5, '0')} enviada a la impresora.`,
        icon: 'success',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      })
    } catch (error) {
      console.error(error)
      Swal.fire({
        title: 'Error de Impresión',
        text: 'No se pudo conectar con la impresora QZ Tray. Revisa que el programa esté abierto.',
        icon: 'error',
        confirmButtonColor: '#2C46AF'
      })
    } finally {
      setImprimiendo(false)
    }
  }, [obtenerVentaCompleta])

  const eliminarItemFactura = useCallback(async (detalleId, productoNombre) => {
    const ventaActual = ventaSeleccionadaRef.current
    if (!ventaActual || procesandoAccion) return

    const resSwal = await Swal.fire({
      title: `¿Devolver ${productoNombre}?`,
      text: 'Este producto regresará al inventario y el total de la factura se recalculará automáticamente.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, devolver producto',
      cancelButtonText: 'Cancelar'
    })

    if (resSwal.isConfirmed) {
      setProcesandoAccion(true)
      try {
        const res = await clienteAxios.post(
          `ventas/${ventaActual.id}/eliminar-item/`,
          { detalle_id: detalleId }
        )

        if (res.data.venta_eliminada) {
          detallesCacheRef.current.delete(ventaActual.id)
          setVentaSeleccionada(null)
          await Swal.fire({
            title: 'Factura Anulada',
            text: 'Como devolviste todos los productos, la factura fue eliminada por completo.',
            icon: 'info',
            confirmButtonColor: '#2C46AF'
          })
          cargarVentas()
        } else {
          const ventaActualizada = res.data.venta
          detallesCacheRef.current.set(ventaActualizada.id, ventaActualizada)
          setVentaSeleccionada(ventaActualizada)
          await Swal.fire({
            title: 'Producto Devuelto',
            text: 'El inventario y la contabilidad fueron recalculados correctamente.',
            icon: 'success',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
          })
          cargarVentas()
        }
      } catch (error) {
        console.error(error)
        Swal.fire({
          title: 'Error',
          text: 'No se pudo devolver el producto.',
          icon: 'error',
          confirmButtonColor: '#2C46AF'
        })
      } finally {
        setProcesandoAccion(false)
      }
    }
  }, [cargarVentas, procesandoAccion])

  const anularVenta = useCallback(async (ventaId) => {
    if (procesandoAccion) return
    const numFactura = ventaId.toString().padStart(5, '0')
    const resultado = await Swal.fire({
      title: `¿Anular Factura #${numFactura}?`,
      text: 'Esta acción eliminará la factura completa y devolverá todos sus productos al inventario.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, anular todo',
      cancelButtonText: 'Cancelar'
    })

    if (resultado.isConfirmed) {
      setProcesandoAccion(true)
      try {
        await clienteAxios.delete(`ventas/${ventaId}/`)

        detallesCacheRef.current.delete(ventaId)
        setVentaSeleccionada((prev) => (prev && prev.id === ventaId ? null : prev))

        await Swal.fire({
          title: '¡Factura Anulada!',
          text: `La Factura #${numFactura} fue eliminada y todo el stock regresó al inventario.`,
          icon: 'success',
          confirmButtonColor: '#2C46AF'
        })

        cargarVentas()
      } catch (error) {
        console.error(error)
        Swal.fire({
          title: 'Error al Anular',
          text: 'Hubo un inconveniente al procesar la anulación.',
          icon: 'error',
          confirmButtonColor: '#2C46AF'
        })
      } finally {
        setProcesandoAccion(false)
      }
    }
  }, [cargarVentas, procesandoAccion])

  return {
    cargando: cargandoInicial,
    cargandoTabla,
    cargandoDetalle,
    procesandoAccion,
    ventasFiltradas: ventas,
    ventaSeleccionada,
    setVentaSeleccionada: cerrarDetalleVenta,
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
    totalIngresos: resumen.totalIngresos,
    totalGanancia: resumen.totalGanancia,
    margenGanancia: resumen.margenGanancia,
    totalVentas: resumen.totalVentas,
    reimprimirFactura,
    eliminarItemFactura,
    anularVenta
  }
}
