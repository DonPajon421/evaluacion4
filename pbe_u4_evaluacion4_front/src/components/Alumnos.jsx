import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { Campo, Errores, Ok, diferencias } from './ui.jsx'

const VACIO = { rut: '', nombres: '', apellidos: '', email: '', carrera: '' }

export default function Alumnos() {
  const [alumnos, setAlumnos] = useState([])
  const [resLista, setResLista] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [resForm, setResForm] = useState(null)
  const [editando, setEditando] = useState(null) // { original, datos }
  const [resEdit, setResEdit] = useState(null)
  const [detalle, setDetalle] = useState(null) // { alumno, res }

  async function cargar() {
    const r = await api.listarAlumnos()
    setResLista(r)
    if (r.status === 200 && Array.isArray(r.data)) setAlumnos(r.data)
  }
  useEffect(() => { cargar() }, [])

  async function crear(e) {
    e.preventDefault()
    const r = await api.crearAlumno(form)
    setResForm(r)
    if (r.status === 201) { setForm(VACIO); cargar() }
  }

  async function guardarEdicion(e) {
    e.preventDefault()
    const cambios = diferencias(editando.original, editando.datos)
    const r = await api.modificarAlumno(editando.original.id, cambios)
    setResEdit(r)
    if (r.status === 200) { setEditando(null); cargar() }
  }

  async function eliminar(a) {
    if (!confirm(`¿Eliminar a ${a.nombres} ${a.apellidos}? Se borran también sus asignaturas.`)) return
    const r = await api.eliminarAlumno(a.id)
    setResEdit(r.status === 204 ? { ...r, texto: 'Alumno eliminado' } : r)
    if (detalle?.alumno.id === a.id) setDetalle(null)
    cargar()
  }

  async function verAsignaturas(a) {
    const r = await api.asignaturasDeAlumno(a.id)
    setDetalle({ alumno: a, res: r })
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const setEd = (k) => (e) => setEditando({ ...editando, datos: { ...editando.datos, [k]: e.target.value } })

  return (
    <section className="grid">
      <div className="card">
        <h3>Nuevo alumno <small>POST /alumno/crear</small></h3>
        <form onSubmit={crear} className="form">
          <Campo label="RUT" value={form.rut} onChange={set('rut')} placeholder="12345678-9" />
          <Campo label="Nombres" value={form.nombres} onChange={set('nombres')} />
          <Campo label="Apellidos" value={form.apellidos} onChange={set('apellidos')} />
          <Campo label="Email" value={form.email} onChange={set('email')} placeholder="nombre@inacapmail.cl" />
          <Campo label="Carrera" value={form.carrera} onChange={set('carrera')} />
          <button>Crear</button>
        </form>
        <Ok res={resForm} texto="Alumno creado" />
        <Errores res={resForm} />
      </div>

      <div className="card wide">
        <div className="row-between">
          <h3>Alumnos <small>GET /alumnos</small></h3>
          <button className="ghost" onClick={cargar}>↻ Recargar</button>
        </div>
        <Errores res={resLista} />
        <Ok res={resEdit} texto={resEdit?.texto ?? 'Cambios guardados'} />
        <Errores res={resEdit} />
        <table>
          <thead><tr><th>id</th><th>RUT</th><th>Nombre</th><th>Email</th><th>Carrera</th><th></th></tr></thead>
          <tbody>
            {alumnos.length === 0 && <tr><td colSpan="6" className="muted">Sin alumnos</td></tr>}
            {alumnos.map((a) =>
              editando?.original.id === a.id ? (
                <tr key={a.id} className="editing">
                  <td>{a.id}</td>
                  <td><input value={editando.datos.rut} onChange={setEd('rut')} /></td>
                  <td>
                    <input value={editando.datos.nombres} onChange={setEd('nombres')} />
                    <input value={editando.datos.apellidos} onChange={setEd('apellidos')} />
                  </td>
                  <td><input value={editando.datos.email} onChange={setEd('email')} /></td>
                  <td><input value={editando.datos.carrera} onChange={setEd('carrera')} /></td>
                  <td className="acciones">
                    <button onClick={guardarEdicion}>Guardar (PATCH)</button>
                    <button className="ghost" onClick={() => setEditando(null)}>Cancelar</button>
                  </td>
                </tr>
              ) : (
                <tr key={a.id}>
                  <td>{a.id}</td><td>{a.rut}</td><td>{a.nombres} {a.apellidos}</td><td>{a.email}</td><td>{a.carrera}</td>
                  <td className="acciones">
                    <button className="ghost" onClick={() => verAsignaturas(a)}>Aprobadas</button>
                    <button className="ghost" onClick={() => { setResEdit(null); setEditando({ original: a, datos: { rut: a.rut, nombres: a.nombres, apellidos: a.apellidos, email: a.email, carrera: a.carrera } }) }}>Editar</button>
                    <button className="danger" onClick={() => eliminar(a)}>Eliminar</button>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
        <p className="hint">Editar envía <b>solo los campos que cambiaste</b> (PATCH parcial).</p>
      </div>

      {detalle && (
        <div className="card wide">
          <div className="row-between">
            <h3>Aprobadas de {detalle.alumno.nombres} {detalle.alumno.apellidos} <small>GET /alumno/{detalle.alumno.id}/asignaturas</small></h3>
            <button className="ghost" onClick={() => setDetalle(null)}>✕</button>
          </div>
          <Errores res={detalle.res} />
          {detalle.res.ok && Array.isArray(detalle.res.data) && (
            <table>
              <thead><tr><th>Código</th><th>Asignatura</th><th>Semestre</th><th>Nota</th></tr></thead>
              <tbody>
                {detalle.res.data.length === 0 && <tr><td colSpan="4" className="muted">Sin asignaturas aprobadas</td></tr>}
                {detalle.res.data.map((s) => (
                  <tr key={s.id}><td>{s.codigo}</td><td>{s.nombre}</td><td>{s.semestre}</td><td>{s.nota_final}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  )
}
