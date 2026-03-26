// src/components/Header.tsx
import './Header.css'

interface HeaderProps {
  onToggleSidebar: () => void
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const agora = new Date().toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

  return (
    <header className="header">
      <div className="header-left">
        <span className="menu-toggle" onClick={onToggleSidebar}>☰</span>
        <div className="logo">
          <div className="logo-icon">SJC</div>
          <span>TR / Editais</span>
        </div>
      </div>
      <div className="header-right">
        <span className="header-clock">🕐 {agora}</span>
        <div className="user-info">
          <span>👤 André Maia</span>
          <span>▼</span>
        </div>
      </div>
    </header>
  )
}