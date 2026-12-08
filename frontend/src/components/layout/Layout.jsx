import { useState } from 'react'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

export default function Layout({ children, setEstaAutenticado }) {
  const [sidebarColapsado, setSidebarColapsado] = useState(false)

  return (
    <div className="flex h-screen bg-slate-100 font-sans overflow-hidden">
      <Sidebar
        colapsado={sidebarColapsado}
        onToggleColapsado={() => setSidebarColapsado((prev) => !prev)}
      />

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <Navbar setEstaAutenticado={setEstaAutenticado} />

        <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto bg-slate-100 flex flex-col">
          {children}
        </main>
      </div>
    </div>
  )
}
