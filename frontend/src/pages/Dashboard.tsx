// src/pages/Dashboard.tsx
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'

export function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="dashboard">
      <h1 className="page-title">Início</h1>

      <div className="stat-cards">
        <div className="stat-card blue">
          <div className="stat-number">0</div>
          <div className="stat-label">Total de TRs</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-number">0</div>
          <div className="stat-label">Pendentes envio</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-number">0</div>
          <div className="stat-label">Em análise</div>
        </div>
        <div className="stat-card green">
          <div className="stat-number">0</div>
          <div className="stat-label">Aprovados</div>
        </div>
        <div className="stat-card red">
          <div className="stat-number">0</div>
          <div className="stat-label">Para corrigir</div>
        </div>
      </div>

      <div className="alerts">
        <div className="alert-box">
          <div className="alert-icon">ℹ️</div>
          <div className="alert-content">
            <div className="alert-title">Nenhum TR pendente no momento.</div>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Ações rápidas</h2>
        <div className="action-buttons">
          <button className="btn btn-success" onClick={() => navigate('/documentos/novo')}>
            + Novo Termo de Referência
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/documentos')}>
            Ver todos os documentos
          </button>
        </div>
      </div>
    </div>
  )
}