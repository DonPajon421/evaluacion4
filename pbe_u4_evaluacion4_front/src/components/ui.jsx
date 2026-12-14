// Piezas compartidas
export function Errores({ res }) {
  if (!res || res.ok) return null
  const d = res.data
  let lineas = []
  if (d && typeof d === 'object' && !Array.isArray(d)) {
    lineas = Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
  } else if (d) lineas = [String(d)]
  return (
    <div className="alert error">
      <b>HTTP {res.status || 'sin respuesta'}</b>
      {lineas.map((l, i) => <div key={i}>{l}</div>)}
    </div>
  )
}

export function Ok({ res, texto }) {
  if (!res || !res.ok) return null
  return <div className="alert ok"><b>HTTP {res.status}</b> {texto}</div>
}

export function Campo({ label, ...props }) {
  return (
    <label className="campo">
      <span>{label}</span>
      <input {...props} />
    </label>
  )
}

// Devuelve solo los campos que cambiaron (para PATCH)
export function diferencias(original, editado) {
  const out = {}
  for (const k of Object.keys(editado)) if (String(editado[k]) !== String(original[k])) out[k] = editado[k]
  return out
}
