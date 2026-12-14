// Verificador automático: crea registros de prueba, revisa los códigos HTTP
// y elimina lo que creó. No reemplaza la revisión del docente.
import { api, request, getToken } from './api.js'

const NO_EXISTE = 999999
const rnd = () => Math.floor(100000 + Math.random() * 899999)

function step(grupo, nombre, esperado, run) {
  return { grupo, nombre, esperado, run }
}

export function construirPasos({ incluirLogout = false } = {}) {
  const ctx = {}
  const s = rnd()
  const alumnoOk = () => ({
    rut: `${s}-K`,
    nombres: 'Prueba',
    apellidos: 'Verificador',
    email: `prueba${s}@inacapmail.cl`,
    carrera: 'Analista Programador',
  })
  const asigOk = (alumno, codigo = `TI${s % 10000}`) => ({
    codigo,
    nombre: 'Programación Backend',
    semestre: '2026-2',
    nota_final: 5.5,
    alumno,
  })
  const necesita = (k) => {
    if (ctx[k] == null) throw new Error('Omitido: falló un paso previo')
  }

  const pasos = [
    // --- Autenticación ---
    step('Autenticación', 'GET /alumnos sin token', 401, () => api.listarAlumnos({ auth: false, tag: 'verif' })),
    step('Autenticación', 'POST /login sin datos', 400, () =>
      request('POST', '/login', {}, { auth: false, tag: 'verif' })),
    step('Autenticación', 'POST /login credenciales malas', 401, () =>
      api.login('no_existe_' + s, 'clave_mala', { tag: 'verif' })),
    step('Autenticación', 'GET /alumnos con token', 200, async () => {
      const r = await api.listarAlumnos({ tag: 'verif' })
      if (r.status === 200 && !Array.isArray(r.data)) return { ...r, nota: 'No devuelve una lista JSON' , forzarFalla: true }
      return r
    }),

    // --- Alumno ---
    step('Alumno', 'POST /alumno/crear sin datos', 400, () => api.crearAlumno({}, { tag: 'verif' })),
    step('Alumno', 'POST /alumno/crear email inválido', 400, () =>
      api.crearAlumno({ ...alumnoOk(), rut: `${s}-1`, email: 'no-es-correo' }, { tag: 'verif' })),
    step('Alumno', 'POST /alumno/crear válido', 201, async () => {
      const r = await api.crearAlumno(alumnoOk(), { tag: 'verif' })
      if (r.status === 201) ctx.alumno = r.data?.id
      if (r.status === 201 && ctx.alumno == null) return { ...r, nota: 'La respuesta no trae el id', forzarFalla: true }
      return r
    }),
    step('Alumno', 'POST /alumno/crear rut repetido', 400, () => api.crearAlumno(alumnoOk(), { tag: 'verif' })),
    step('Alumno', 'PUT /alumno/crear también crea', 201, async () => {
      const r = await request('PUT', '/alumno/crear', { ...alumnoOk(), rut: `${s}-2` }, { tag: 'verif' })
      if (r.status === 201) ctx.alumno2 = r.data?.id
      return r
    }),
    step('Alumno', 'PATCH /alumno/modificar/<id> parcial', 200, async () => {
      necesita('alumno')
      const r = await api.modificarAlumno(ctx.alumno, { carrera: 'Ingeniería en Informática' }, { tag: 'verif' })
      if (r.status === 200 && r.data?.carrera !== 'Ingeniería en Informática')
        return { ...r, nota: 'No devolvió el dato modificado', forzarFalla: true }
      return r
    }),
    step('Alumno', 'PATCH /alumno/modificar/<id> dato inválido', 400, () => {
      necesita('alumno')
      return api.modificarAlumno(ctx.alumno, { email: 'malo' }, { tag: 'verif' })
    }),
    step('Alumno', 'PATCH /alumno/modificar/<id> inexistente', 404, () =>
      api.modificarAlumno(NO_EXISTE, { carrera: 'X' }, { tag: 'verif' })),
    step('Alumno', 'GET /alumno/<id>/asignaturas (vacío)', 200, async () => {
      necesita('alumno')
      const r = await api.asignaturasDeAlumno(ctx.alumno, { tag: 'verif' })
      if (r.status === 200 && !(Array.isArray(r.data) && r.data.length === 0))
        return { ...r, nota: 'Debería ser una lista vacía', forzarFalla: true }
      return r
    }),
    step('Alumno', 'GET /alumno/<id>/asignaturas inexistente', 404, () =>
      api.asignaturasDeAlumno(NO_EXISTE, { tag: 'verif' })),

    // --- AsignaturaSemestre ---
    step('Asignatura', 'POST /asignatura/crear válida', 201, async () => {
      necesita('alumno')
      const r = await api.crearAsignatura(asigOk(ctx.alumno), { tag: 'verif' })
      if (r.status === 201) ctx.asig = r.data?.id
      return r
    }),
    step('Asignatura', 'POST /asignatura/crear sin datos', 400, () => api.crearAsignatura({}, { tag: 'verif' })),
    step('Asignatura', 'POST /asignatura/crear nota 3.9 (reprobada)', 400, () => {
      necesita('alumno')
      return api.crearAsignatura({ ...asigOk(ctx.alumno, 'REP001'), nota_final: 3.9 }, { tag: 'verif' })
    }),
    step('Asignatura', 'POST /asignatura/crear nota 7.1', 400, () => {
      necesita('alumno')
      return api.crearAsignatura({ ...asigOk(ctx.alumno, 'REP002'), nota_final: 7.1 }, { tag: 'verif' })
    }),
    step('Asignatura', 'POST /asignatura/crear alumno inexistente', 400, () =>
      api.crearAsignatura(asigOk(NO_EXISTE, 'NOEX01'), { tag: 'verif' })),
    step('Asignatura', 'POST /asignatura/crear código repetido mismo alumno', 400, () => {
      necesita('alumno')
      return api.crearAsignatura(asigOk(ctx.alumno), { tag: 'verif' })
    }),
    step('Asignatura', 'GET /asignaturas', 200, async () => {
      necesita('asig')
      const r = await api.listarAsignaturas({ tag: 'verif' })
      if (r.status === 200 && !(Array.isArray(r.data) && r.data.some((a) => a.id === ctx.asig)))
        return { ...r, nota: 'No aparece la asignatura creada', forzarFalla: true }
      return r
    }),
    step('Asignatura', 'GET /alumno/<id>/asignaturas (1 registro)', 200, async () => {
      necesita('asig')
      const r = await api.asignaturasDeAlumno(ctx.alumno, { tag: 'verif' })
      if (r.status === 200 && !(Array.isArray(r.data) && r.data.length === 1))
        return { ...r, nota: 'Debería traer solo 1 asignatura', forzarFalla: true }
      return r
    }),
    step('Asignatura', 'PATCH /asignatura/modificar/<id> nota 6.5', 200, async () => {
      necesita('asig')
      const r = await api.modificarAsignatura(ctx.asig, { nota_final: 6.5 }, { tag: 'verif' })
      if (r.status === 200 && Number(r.data?.nota_final) !== 6.5)
        return { ...r, nota: 'No devolvió la nota modificada', forzarFalla: true }
      return r
    }),
    step('Asignatura', 'PATCH /asignatura/modificar/<id> nota 8.0', 400, () => {
      necesita('asig')
      return api.modificarAsignatura(ctx.asig, { nota_final: 8.0 }, { tag: 'verif' })
    }),
    step('Asignatura', 'PATCH /asignatura/modificar/<id> inexistente', 404, () =>
      api.modificarAsignatura(NO_EXISTE, { nota_final: 5.0 }, { tag: 'verif' })),
    step('Asignatura', 'DELETE /asignatura/eliminar/<id>', 204, () => {
      necesita('asig')
      return api.eliminarAsignatura(ctx.asig, { tag: 'verif' })
    }),
    step('Asignatura', 'DELETE /asignatura/eliminar/<id> otra vez', 404, () => {
      necesita('asig')
      return api.eliminarAsignatura(ctx.asig, { tag: 'verif' })
    }),

    // --- Eliminación de alumno + CASCADE ---
    step('Alumno', 'DELETE /alumno/eliminar/<id> (con asignatura)', 204, async () => {
      necesita('alumno')
      const a = await api.crearAsignatura(asigOk(ctx.alumno, 'CASC01'), { tag: 'verif' })
      ctx.asigCascada = a.status === 201 ? a.data?.id : null
      return api.eliminarAlumno(ctx.alumno, { tag: 'verif' })
    }),
    step('Alumno', 'CASCADE: su asignatura también se borró', 404, () => {
      necesita('asigCascada')
      return api.modificarAsignatura(ctx.asigCascada, { nota_final: 5.0 }, { tag: 'verif' })
    }),
    step('Alumno', 'DELETE /alumno/eliminar/<id> otra vez', 404, () => {
      necesita('alumno')
      return api.eliminarAlumno(ctx.alumno, { tag: 'verif' })
    }),
    step('Alumno', 'DELETE /alumno/eliminar/<id> inexistente', 404, async () => {
      if (ctx.alumno2) await api.eliminarAlumno(ctx.alumno2, { tag: 'verif' }) // limpieza
      return api.eliminarAlumno(NO_EXISTE, { tag: 'verif' })
    }),
    step('Decoradores', 'GET /alumno/crear (método no permitido)', 405, async () => {
      return request('GET', '/alumno/crear', undefined, { tag: 'verif' })
    }),
  ]

  if (incluirLogout) {
    pasos.push(
      step('Autenticación', 'POST /logout', 202, async () => {
        ctx.tokenViejo = getToken()
        return api.logout({ tag: 'verif' })
      }),
      step('Autenticación', 'Token anterior ya no sirve', 401, () =>
        api.listarAlumnos({ token: ctx.tokenViejo, tag: 'verif' })),
    )
  }
  return pasos
}

export async function ejecutar(pasos, onResultado) {
  const resultados = []
  for (const [i, p] of pasos.entries()) {
    let res
    try {
      const r = await p.run()
      const ok = r.status === p.esperado && !r.forzarFalla
      res = { ...p, i, status: r.status, ok, nota: r.nota, data: r.data }
    } catch (e) {
      res = { ...p, i, status: null, ok: false, omitido: true, nota: e.message }
    }
    resultados.push(res)
    onResultado?.(res, resultados)
  }
  return resultados
}
