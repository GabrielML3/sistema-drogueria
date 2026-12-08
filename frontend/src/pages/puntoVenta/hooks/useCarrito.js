import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import Swal from 'sweetalert2'
import clienteAxios from '../../../api/axios'
import { imprimirTicket, abrirCajon } from '../../../services/printerService'

export function useCarrito() {
  const [busqueda, setBusqueda] = useState('')
  const [carrito, setCarrito] = useState([])
  const [cargando, setCargando] = useState(false)
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true)
  const [todosLosProductos, setTodosLosProductos] = useState([])
  const [modalFiarAbierto, setModalFiarAbierto] = useState(false)

  const buscadorRef = useRef(null)
  const modalFiarAbiertoRef = useRef(false)

  useEffect(() => {
    modalFiarAbiertoRef.current = modalFiarAbierto
  }, [modalFiarAbierto])

  const enfocarBuscador = useCallback((forzar = false) => {
    if (!forzar && modalFiarAbiertoRef.current) return

    if (buscadorRef.current) {
      buscadorRef.current.focus()
      buscadorRef.current.select?.()
    } else {
      const input = document.querySelector('input[name="busqueda"]')
      input?.focus()
      input?.select()
    }
  }, [])

  const cargarProductos = useCallback(async () => {
    try {
      const res = await clienteAxios.get('productos/')
      setTodosLosProductos(Array.isArray(res.data) ? res.data : [])
    } catch (error) {
      console.error(error)
    } finally {
      setCargandoCatalogo(false)
    }
  }, [])

  useEffect(() => {
    let activo = true
    clienteAxios
      .get('productos/')
      .then((res) => {
        if (activo) {
          setTodosLosProductos(Array.isArray(res.data) ? res.data : [])
        }
      })
      .catch((error) => {
        console.error(error)
      })
      .finally(() => {
        if (activo) setCargandoCatalogo(false)
      })

    const timer = setTimeout(() => {
      enfocarBuscador(true)
    }, 100)

    return () => {
      activo = false
      clearTimeout(timer)
    }
  }, [enfocarBuscador])

  const resultados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim()
    if (!termino) return []
    return todosLosProductos.filter(
      (producto) =>
        producto.nombre.toLowerCase().includes(termino) ||
        producto.codigo_barras?.toLowerCase().includes(termino)
    )
  }, [busqueda, todosLosProductos])

  const agregarAlCarrito = useCallback(
    (producto, tipoUnidad, precio, cantidad = 1) => {
      const idUnico = `${producto.id}-${tipoUnidad}`
      setCarrito((prev) => {
        const existe = prev.find((item) => item.idUnico === idUnico)
        if (existe) {
          return prev.map((item) =>
            item.idUnico === idUnico
              ? { ...item, cantidad: item.cantidad + cantidad }
              : item
          )
        }
        return [
          ...prev,
          { ...producto, idUnico, tipo_unidad: tipoUnidad, precioVentaReal: precio, cantidad }
        ]
      })
      setBusqueda('')
      setTimeout(() => enfocarBuscador(true), 50)
    },
    [enfocarBuscador]
  )

  const actualizarCantidad = useCallback((idUnico, delta) => {
    setCarrito((prev) =>
      prev.map((item) =>
        item.idUnico === idUnico
          ? { ...item, cantidad: Math.max(1, item.cantidad + delta) }
          : item
      )
    )
  }, [])

  const fijarCantidadDirecta = useCallback((idUnico, valorTexto) => {
    setCarrito((prev) =>
      prev.map((item) => {
        if (item.idUnico === idUnico) {
          const num = parseInt(valorTexto, 10)
          const nuevaCantidad = isNaN(num) || num < 1 ? 1 : num
          return { ...item, cantidad: nuevaCantidad }
        }
        return item
      })
    )
  }, [])

  const eliminarDelCarrito = useCallback(
    (idUnico) => {
      setCarrito((prev) => prev.filter((item) => item.idUnico !== idUnico))
      enfocarBuscador(true)
    },
    [enfocarBuscador]
  )

  const limpiarCarrito = useCallback(() => {
    setCarrito([])
    enfocarBuscador(true)
  }, [enfocarBuscador])

  const totalPagar = useMemo(() => {
    return carrito.reduce(
      (sum, item) => sum + parseFloat(item.precioVentaReal || 0) * item.cantidad,
      0
    )
  }, [carrito])

  const finalizarVenta = useCallback(
    (totalRegistrado) => {
      Swal.fire({
        title: 'Facturación Exitosa',
        text: `El total cobrado es de $${Number(totalRegistrado).toLocaleString('es-CO')}`,
        icon: 'success',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#16a34a',
        didClose: () => {
          setTimeout(() => enfocarBuscador(true), 50)
        }
      })
      setCarrito([])
      setBusqueda('')
      setCargando(false)
      cargarProductos()
    },
    [cargarProductos, enfocarBuscador]
  )

  const facturarVenta = useCallback(
    async (imprimir = false) => {
      if (carrito.length === 0 || cargando) return

      const confirmacion = await Swal.fire({
        title: imprimir ? '¿Imprimir y Facturar?' : '¿Cobrar Venta?',
        text: `Estás a punto de registrar una venta por $${totalPagar.toLocaleString('es-CO')}`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#16a34a',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, registrar',
        cancelButtonText: 'Cancelar',
        didClose: () => {
          enfocarBuscador(true)
        }
      })

      if (!confirmacion.isConfirmed) return

      setCargando(true)
      const payload = {
        items: carrito.map((item) => ({
          id: item.id,
          tipo_unidad: item.tipo_unidad,
          cantidad: item.cantidad
        }))
      }

      try {
        const res = await clienteAxios.post('ventas/procesar/', payload)

        if (imprimir) {
          await imprimirTicket({
            id: res.data.venta_id,
            total: totalPagar,
            items: carrito
          })
        } else {
          await abrirCajon()
        }

        finalizarVenta(res.data.total)
      } catch (error) {
        const mensajeError =
          error.response?.data?.error || 'Asegúrate de tener la app QZ Tray abierta en tu PC.'
        Swal.fire({
          title: 'Error en la venta',
          text: mensajeError,
          icon: 'warning',
          confirmButtonColor: '#eab308',
          didClose: () => {
            enfocarBuscador(true)
          }
        })
        setCargando(false)
      }
    },
    [carrito, cargando, totalPagar, enfocarBuscador, finalizarVenta]
  )

  const registrarFiado = useCallback(
    async (datosCliente) => {
      if (carrito.length === 0 || cargando) return false

      setCargando(true)
      const payload = {
        ...datosCliente,
        items: carrito.map((item) => ({
          id: item.id,
          tipo_unidad: item.tipo_unidad,
          cantidad: item.cantidad
        }))
      }

      try {
        const res = await clienteAxios.post('deudas/registrar-pos/', payload)
        setModalFiarAbierto(false)

        await Swal.fire({
          title: '¡Registrado en Deudas!',
          text: `Cuenta de ${res.data.deuda.cliente_nombre} actualizada. Saldo pendiente: $${parseFloat(
            res.data.deuda.saldo_pendiente
          ).toLocaleString('es-CO')}`,
          icon: 'success',
          confirmButtonColor: '#2C46AF',
          didClose: () => {
            setTimeout(() => enfocarBuscador(true), 50)
          }
        })

        setCarrito([])
        setBusqueda('')
        cargarProductos()
        return true
      } catch (error) {
        const msg = error.response?.data?.error || 'No se pudo registrar la deuda.'
        Swal.fire({
          title: 'Error al Fiar',
          text: msg,
          icon: 'error',
          confirmButtonColor: '#2C46AF'
        })
        return false
      } finally {
        setCargando(false)
      }
    },
    [carrito, cargando, cargarProductos, enfocarBuscador]
  )

  const cerrarModalFiar = useCallback(() => {
    setModalFiarAbierto(false)
    setTimeout(() => enfocarBuscador(true), 50)
  }, [enfocarBuscador])

  return {
    busqueda,
    setBusqueda,
    carrito,
    cargando,
    cargandoCatalogo,
    totalProductos: todosLosProductos.length,
    resultados,
    totalPagar,
    buscadorRef,
    enfocarBuscador,
    agregarAlCarrito,
    actualizarCantidad,
    fijarCantidadDirecta,
    eliminarDelCarrito,
    limpiarCarrito,
    facturarVenta,
    modalFiarAbierto,
    setModalFiarAbierto,
    cerrarModalFiar,
    registrarFiado
  }
}
