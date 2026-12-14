import { useState } from 'react'

const clase = (s) => (s >= 200 && s < 300 ? 's2' : s >= 400 && s < 500 ? 's4' : s >= 500 ? 's5' : 's0')

export default function RegistroPeticiones({ log, onLimpiar }) {
  const [abierto, setAbierto] = useState(null)
  return (
    <aside className="log">
      <div className="row-between">
        <h3>Peticiones</h3>
        <button className="ghost" onClick={onLimpiar}>Limpiar</button>
      </div>
      <p className="muted">Cada llamada al backend con su código HTTP. Clic para ver el detalle.</p>
      <ul>
        {log.map((e, i) => (
          <li key={log.length - i} onClick={() => setAbierto(abierto === e ? null : e)}>
            <div className="linea">
              <span className={`status ${clase(e.status)}`}>{e.status || 'ERR'}</span>
              <span className="metodo">{e.method}</span>
              <span className="ruta">{e.path}</span>
              {e.tag === 'verif' && <span className="tag">verif</span>}
            </div>
            {abierto === e && (
              <pre>{e.body !== undefined && `→ ${JSON.stringify(e.body, null, 1)}\n`}← {JSON.stringify(e.data, null, 1) ?? '(sin cuerpo)'}</pre>
            )}
          </li>
        ))}
      </ul>
    </aside>
  )
}
