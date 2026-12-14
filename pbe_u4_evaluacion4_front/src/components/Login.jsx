import { useState } from 'react'
import { api } from '../api.js'
import { Errores } from './ui.jsx'

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [res, setRes] = useState(null)
  const [cargando, setCargando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setCargando(true)
    const r = await api.login(username, password)
    setCargando(false)
    setRes(r)
    if (r.status === 200 && r.data?.token) onLogin({ token: r.data.token, usuario: r.data.usuario ?? username })
    else if (r.status === 200) setRes({ ...r, ok: false, data: { error: 'Respuesta 200 sin campo "token"' } })
  }

  return (
    <div className="login card">
      <h2>Iniciar sesión</h2>
      <p className="muted">Usa un usuario creado con <code>createsuperuser</code>. Se envía a <code>POST /login</code>.</p>
      <form onSubmit={enviar}>
        <label className="campo"><span>Usuario</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
        </label>
        <label className="campo"><span>Contraseña</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button disabled={cargando}>{cargando ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <Errores res={res} />
      <p className="hint">Tip: prueba enviar vacío (esperado 400) y una clave mala (esperado 401).</p>
    </div>
  )
}
