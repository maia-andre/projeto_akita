// src/components/Sidebar.tsx
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './Sidebar.css'

interface SidebarProps {
  collapsed: boolean
}

export function Sidebar({ collapsed }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [openMenus, setOpenMenus] = useState<string[]>(['documentos'])

  const toggle = (id: string) => {
    setOpenMenus(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    )
  }

  const isOpen = (id: string) => openMenus.includes(id)

  return (
    <nav className={`sidebar ${collapsed ? 'collapsed' : ''}`}>

      <div className="nav-item">
        <div
          className={`nav-header ${location.pathname === '/' ? 'active' : ''}`}
          onClick={() => navigate('/')}
        >
          <span className="nav-icon">🏠</span>
          <span className="nav-text">Início</span>
        </div>
      </div>

      <div className="nav-item">
        <div className="nav-header" onClick={() => toggle('documentos')}>
          <span className="nav-icon">📄</span>
          <span className="nav-text">Documentos</span>
          <span className={`nav-arrow ${isOpen('documentos') ? 'open' : ''}`}>▶</span>
        </div>
        {isOpen('documentos') && (
          <div className="submenu">
            <div
              className={`submenu-item ${location.pathname === '/documentos' ? 'active' : ''}`}
              onClick={() => navigate('/documentos')}
            >
              Todos os TRs / Editais
            </div>
            <div
              className={`submenu-item ${location.pathname === '/documentos/novo' ? 'active' : ''}`}
              onClick={() => navigate('/documentos/novo')}
            >
              + Novo documento
            </div>
          </div>
        )}
      </div>

      <div className="nav-item">
        <div className="nav-header" onClick={() => toggle('relatorios')}>
          <span className="nav-icon">📊</span>
          <span className="nav-text">Relatórios</span>
          <span className={`nav-arrow ${isOpen('relatorios') ? 'open' : ''}`}>▶</span>
        </div>
        {isOpen('relatorios') && (
          <div className="submenu">
            <div className="submenu-item">Em desenvolvimento</div>
          </div>
        )}
      </div>

      <div className="nav-item">
        <div className="nav-header" onClick={() => toggle('config')}>
          <span className="nav-icon">⚙️</span>
          <span className="nav-text">Configurações</span>
          <span className={`nav-arrow ${isOpen('config') ? 'open' : ''}`}>▶</span>
        </div>
        {isOpen('config') && (
          <div className="submenu">
            <div className="submenu-item">Em desenvolvimento</div>
          </div>
        )}
      </div>

    </nav>
  )
}