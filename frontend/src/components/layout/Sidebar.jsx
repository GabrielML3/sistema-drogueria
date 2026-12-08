import { Link, useLocation } from 'react-router-dom'
import {
  ShoppingCart,
  Package,
  BarChart3,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react'

const ITEMS_MENU = [
  { path: '/', label: 'Punto de Venta', icon: ShoppingCart },
  { path: '/inventario', label: 'Inventario', icon: Package },
  { path: '/deudas', label: 'Deudas / Fiados', icon: BookOpen },
  { path: '/contabilidad', label: 'Contabilidad', icon: BarChart3 }
]

export default function Sidebar({ colapsado = false, onToggleColapsado }) {
  const location = useLocation()

  return (
    <aside
      className={`${
        colapsado ? 'w-20' : 'w-64'
      } bg-slate-800 text-white flex flex-col h-screen shrink-0 font-sans border-r border-slate-700 transition-all duration-200`}
    >
      <Link
        to="/"
        className={`h-16 border-b border-slate-700 flex items-center hover:bg-slate-700/70 transition-colors cursor-pointer ${
          colapsado ? 'justify-center px-2' : 'px-5'
        }`}
        title="Ir al Punto de Venta"
      >
        <img
          src="/logo (1).png"
          alt="Logo Don Sixto"
          className={`object-contain shrink-0 ${colapsado ? 'w-10 h-10' : 'w-11 h-11 mr-3'}`}
        />
        {!colapsado && (
          <div className="flex flex-col justify-center leading-tight overflow-hidden">
            <span className="text-sm font-extrabold tracking-tight truncate">DON SIXTO</span>
            <span className="text-sm font-extrabold tracking-tight text-blue-300 mt-0.5 truncate">
              GABRIEL
            </span>
          </div>
        )}
      </Link>

      <nav className={`flex-1 py-4 space-y-1.5 ${colapsado ? 'px-2.5' : 'px-3.5'}`}>
        {ITEMS_MENU.map((item) => {
          const Icon = item.icon
          const activo = location.pathname === item.path

          return (
            <Link
              key={item.path}
              to={item.path}
              title={colapsado ? item.label : undefined}
              className={`w-full flex items-center rounded-xl transition-all duration-150 font-semibold text-sm ${
                colapsado ? 'justify-center p-3' : 'px-3.5 py-3 gap-3'
              } ${
                activo
                  ? 'bg-[#2C46AF] text-white shadow-md shadow-[#2C46AF]/25'
                  : 'text-slate-300 hover:bg-slate-700/80 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!colapsado && <span className="truncate">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-slate-700 flex flex-col gap-2">
        {onToggleColapsado && (
          <button
            type="button"
            onClick={onToggleColapsado}
            title={colapsado ? 'Expandir menú' : 'Colapsar menú'}
            className={`w-full flex items-center rounded-lg py-2 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-700/80 transition-colors cursor-pointer ${
              colapsado ? 'justify-center px-2' : 'justify-center gap-2 px-3'
            }`}
          >
            {colapsado ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>Ocultar menú</span>
              </>
            )}
          </button>
        )}
        <div className="text-[11px] text-slate-500 text-center font-mono">v1.1.0</div>
      </div>
    </aside>
  )
}
