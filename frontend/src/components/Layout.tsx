// src/components/Layout.tsx
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import './Layout.css'

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="layout">
      <Header onToggleSidebar={() => setSidebarOpen(v => !v)} />
      <Sidebar collapsed={!sidebarOpen} />
      <main className={`main-content ${sidebarOpen ? '' : 'expanded'}`}>
        <Outlet />
      </main>
    </div>
  )
}