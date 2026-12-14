import { useEffect, useState } from 'react'
import { api, onLog, setToken } from './api.js'
import Login from './components/Login.jsx'
import Alumnos from './components/Alumnos.jsx'
import Asignaturas from './components/Asignaturas.jsx'
import Verificador from './components/Verificador.jsx'
import RegistroPeticiones from './components/RegistroPeticiones.jsx'

const TABS = ['Alumnos', 'Asignaturas', 'Verificador']

export default function App() {
  const [sesion, setSesionState] = useState(() => {
    const s = sessionStorage.getItem('sesion')
    const ses = s ? JSON.parse(s) : null
    setToken(ses?.token ?? null)
    return ses
  })

  // El token se fija antes de renderizar las vistas que lo usan
  function setSesion(ses) {
    setToken(ses?.token ?? null)
    if (ses) sessionStorage.setItem('sesion', JSON.stringify(ses))
    else sessionStorage.removeItem('sesion')
    setSesionState(ses)
  }
  const [tab, setTab] = useState('Alumnos')
  const [log, setLog] = useState([])

  useEffect(() => onLog((e) => setLog((l) => [e, ...l].slice(0, 200))), [])

  // Si el backend responde 401 en una vista normal, el token ya no sirve
  useEffect(() => {
    const e = log[0]
    if (sesion && e && e.status === 401 && e.tag !== 'verif' && e.path !== '/login') setSesion(null)
  }, [log, sesion])

  async function cerrarSesion() {
    await api.logout()
    setSesion(null)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <strong>Evaluación IV</strong>
          <span>Programación Backend · TI3041</span>
        </div>
        {sesion && (
          <div className="user">
            <span>👤 {sesion.usuario}</span>
            <button className="ghost" onClick={cerrarSesion}>Cerrar sesión</button>
          </div>
        )}
      </header>

      <div className="layout">
        <main>
          {!sesion ? (
            <Login onLogin={setSesion} />
          ) : (
            <>
              <nav className="tabs">
                {TABS.map((t) => (
                  <button key={t} className={t === tab ? 'tab active' : 'tab'} onClick={() => setTab(t)}>{t}</button>
                ))}
              </nav>
              {tab === 'Alumnos' && <Alumnos />}
              {tab === 'Asignaturas' && <Asignaturas />}
              {tab === 'Verificador' && <Verificador onLogout={() => setSesion(null)} />}
            </>
          )}
        </main>
        <RegistroPeticiones log={log} onLimpiar={() => setLog([])} />
      </div>
    </div>
  )
}
