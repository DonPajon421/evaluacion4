import { useState } from 'react'
import { construirPasos, ejecutar } from '../verificador.js'

export default function Verificador({ onLogout }) {
  const [resultados, setResultados] = useState([])
  const [corriendo, setCorriendo] = useState(false)
  const [conLogout, setConLogout] = useState(false)
  const [total, setTotal] = useState(0)

  async function correr() {
    const pasos = construirPasos({ incluirLogout: conLogout })
    setTotal(pasos.length)
    setResultados([])
    setCorriendo(true)
    await ejecutar(pasos, (_, todos) => setResultados([...todos]))
    setCorriendo(false)
    if (conLogout) setTimeout(onLogout, 1500)
  }

  const ok = resultados.filter((r) => r.ok).length
  const grupos = [...new Set(resultados.map((r) => r.grupo))]

  return (
    <section className="card">
      <div className="row-between">
        <div>
          <h3>Verificador automático</h3>
          <p className="muted">
            Crea un alumno y asignaturas de prueba, revisa cada código HTTP y borra lo que creó.
            Que todo salga ✓ <b>no es la nota</b>: el docente revisa además el código.
          </p>
        </div>
        <div className="verif-ctrl">
          <label className="check">
            <input type="checkbox" checked={conLogout} onChange={(e) => setConLogout(e.target.checked)} disabled={corriendo} />
            Probar logout al final
          </label>
          <button onClick={correr} disabled={corriendo}>{corriendo ? 'Probando…' : '▶ Ejecutar'}</button>
        </div>
      </div>

      {total > 0 && (
        <div className="progreso">
          <div className="barra"><div style={{ width: `${(resultados.length / total) * 100}%` }} /></div>
          <b className={ok === total ? 'txt-ok' : ''}>{ok} / {total} correctos</b>
        </div>
      )}

      {grupos.map((g) => (
        <div key={g} className="grupo">
          <h4>{g}</h4>
          <table className="verif">
            <thead><tr><th></th><th>Prueba</th><th>Esperado</th><th>Obtenido</th><th>Nota</th></tr></thead>
            <tbody>
              {resultados.filter((r) => r.grupo === g).map((r) => (
                <tr key={r.i} className={r.ok ? 'pass' : r.omitido ? 'skip' : 'fail'}>
                  <td>{r.ok ? '✓' : r.omitido ? '–' : '✗'}</td>
                  <td><code>{r.nombre}</code></td>
                  <td>{r.esperado}</td>
                  <td>{r.status ?? '—'}</td>
                  <td className="muted">{r.nota ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      {conLogout && !corriendo && resultados.length === total && total > 0 && (
        <p className="hint">Se cerró la sesión: vuelve a ingresar.</p>
      )}
    </section>
  )
}
