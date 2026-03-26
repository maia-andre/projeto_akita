// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { DocumentList } from './pages/DocumentList'
import { DocumentForm } from './pages/DocumentForm'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="documentos" element={<DocumentList />} />
          <Route path="documentos/novo" element={<DocumentForm />} />
          <Route path="documentos/:id" element={<DocumentForm />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App