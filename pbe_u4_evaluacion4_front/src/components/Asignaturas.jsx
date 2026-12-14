import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { Campo, Errores, Ok, diferencias } from './ui.jsx'

const VACIO = { codigo: '', nombre: '', semestre: '2026-2', nota_final: '', alumno: '' }

export default function Asignaturas() {
  const [lista, setLista] = useState([])
  const [alumnos, setAlumnos] = useState([])
  const [resLista, setResLista] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [resForm, setResForm] = useState(null)
  const [editando, setEditando] = useState(null)
  const [resEdit, setResEdit] = useState(null)

  async function cargar() {
    const [r, ra] = await Promise.all([api.listarAsignaturas(), api.listarAlumnos()])
    setResLista(r)
    if (r.status === 200 && Array.isArray(r.data)) setLista(r.data)
    if (ra.status === 200 && Array.isArray(ra.data)) setAlumnos(ra.data)
  }
  useEffect(() => { cargar() }, [])

  const nombreAlumno = (id) => {
    const a = alumnos.find((x) => x.id === Number(id))
    return a ? `${a.nombres} ${a.apellidos}` : `id ${id}`
  }

  // Convierte strings del formulario a lo que espera la API
  const limpiar = (d) => {
    const o = { ...d }
    if ('nota_final' in o) o.nota_final = o.nota_final === '' ? '' : Number(o.nota_final)
    if ('alumno' in o) o.alumno = o.alumno === '' ? '' : Number(o.alumno)
    for (const k of Object.keys(o)) if (o[k] === '') delete o[k] // campo vacío = no enviado
    return o
  }

  async function crear(e) {
    e.preventDefault()
    const r = await api.crearAsignatura(limpiar(form))
    setResForm(r)
    if (r.status === 201) { setForm({ ...VACIO, alumno: form.alumno }); cargar() }
  }

  async function guardarEdicion(e) {
    e.preventDefault()
    const cambios = diferencias(editando.original, editando.datos)
    if ('nota_final' in cambios) cambios.nota_final = Number(cambios.nota_final)
    if ('alumno' in cambios) cambios.alumno = Number(cambios.alumno)
    const r = await api.modificarAsignatura(editando.original.id, cambios)
    setResEdit(r)
    if (r.status === 200) { setEditando(null); cargar() }
  }

  async function eliminar(s) {
    if (!confirm(`¿Eliminar ${s.codigo} - ${s.nombre}?`)) return
    const r = await api.eliminarAsignatura(s.id)
    setResEdit(r.status === 204 ? { ...r, texto: 'Asignatura eliminada' } : r)
    cargar()
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const setEd = (k) => (e) => setEditando({ ...editando, datos: { ...editando.datos, [k]: e.target.value } })

  return (
    <section className="grid">
      <div className="card">
        <h3>Registrar aprobada <small>POST /asignatura/crear</small></h3>
        <form onSubmit={crear} className="form">
          <Campo label="Código" value={form.codigo} onChange={set('codigo')} placeholder="TI3041" />
          <Campo label="Nombre" value={form.nombre} onChange={set('nombre')} placeholder="Programación Backend" />
          <Campo label="Semestre" value={form.semestre} onChange={set('semestre')} placeholder="2026-2" />
          <Campo label="Nota final (4.0 a 7.0)" type="number" step="0.1" value={form.nota_final} onChange={set('nota_final')} />
          <label className="campo">
            <span>Alumno (id)</span>
            <div className="inline">
              <select value={alumnos.some((a) => String(a.id) === form.alumno) ? form.alumno : ''} onChange={set('alumno')}>
                <option value="">— elegir —</option>
                {alumnos.map((a) => <option key={a.id} value={a.id}>{a.id} · {a.nombres} {a.apellidos}</option>)}
              </select>
              <input className="id" type="number" value={form.alumno} onChange={set('alumno')} placeholder="id" title="Puedes escribir un id que no exista para probar el 400" />
            </div>
          </label>
          <button>Registrar</button>
        </form>
        <Ok res={resForm} texto="Asignatura registrada" />
        <Errores res={resForm} />
        <p className="hint">Prueba nota 3.9, un id de alumno que no exista o repetir el código para el mismo alumno: todos deben dar 400.</p>
      </div>

      <div className="card wide">
        <div className="row-between">
          <h3>Asignaturas aprobadas <small>GET /asignaturas</small></h3>
          <button className="ghost" onClick={cargar}>↻ Recargar</button>
        </div>
        <Errores res={resLista} />
        <Ok res={resEdit} texto={resEdit?.texto ?? 'Cambios guardados'} />
        <Errores res={resEdit} />
        <table>
          <thead><tr><th>id</th><th>Código</th><th>Nombre</th><th>Semestre</th><th>Nota</th><th>Alumno</th><th></th></tr></thead>
          <tbody>
            {lista.length === 0 && <tr><td colSpan="7" className="muted">Sin registros</td></tr>}
            {lista.map((s) =>
              editando?.original.id === s.id ? (
                <tr key={s.id} className="editing">
                  <td>{s.id}</td>
                  <td><input value={editando.datos.codigo} onChange={setEd('codigo')} /></td>
                  <td><input value={editando.datos.nombre} onChange={setEd('nombre')} /></td>
                  <td><input value={editando.datos.semestre} onChange={setEd('semestre')} /></td>
                  <td><input type="number" step="0.1" value={editando.datos.nota_final} onChange={setEd('nota_final')} /></td>
                  <td><input type="number" value={editando.datos.alumno} onChange={setEd('alumno')} /></td>
                  <td className="acciones">
                    <button onClick={guardarEdicion}>Guardar (PATCH)</button>
                    <button className="ghost" onClick={() => setEditando(null)}>Cancelar</button>
                  </td>
                </tr>
              ) : (
                <tr key={s.id}>
                  <td>{s.id}</td><td>{s.codigo}</td><td>{s.nombre}</td><td>{s.semestre}</td>
                  <td><span className="nota">{s.nota_final}</span></td><td>{nombreAlumno(s.alumno)}</td>
                  <td className="acciones">
                    <button className="ghost" onClick={() => { setResEdit(null); setEditando({ original: s, datos: { codigo: s.codigo, nombre: s.nombre, semestre: s.semestre, nota_final: s.nota_final, alumno: s.alumno } }) }}>Editar</button>
                    <button className="danger" onClick={() => eliminar(s)}>Eliminar</button>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
