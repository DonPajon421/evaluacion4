// Cliente HTTP mínimo. Toda petición queda registrada en el log.
let BASE = '/api'
let token = null
const listeners = new Set()

export function setBase(url) { BASE = url }
export function setToken(t) { token = t }
export function getToken() { return token }
export function onLog(fn) { listeners.add(fn); return () => listeners.delete(fn) }

/**
 * request('POST', '/alumno/crear', {...})
 * opts.auth = false   -> no envía el header Authorization
 * opts.token = 'xxx'  -> usa ese token en vez del actual
 */
export async function request(method, path, body, opts = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const useToken = opts.token ?? token
  if (opts.auth !== false && useToken) headers.Authorization = `Token ${useToken}`

  let status = 0
  let data = null
  try {
    const res = await fetch(BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
    status = res.status
    const text = await res.text()
    try { data = text ? JSON.parse(text) : null } catch { data = text.slice(0, 300) }
  } catch (e) {
    data = { error: `Sin conexión con el backend (${e.message})` }
  }

  const entry = { at: new Date(), method, path, status, data, body, tag: opts.tag }
  listeners.forEach((fn) => fn(entry))
  return { status, data, ok: status >= 200 && status < 300 }
}

// Endpoints de la evaluación
export const api = {
  login: (username, password, o) => request('POST', '/login', { username, password }, { auth: false, ...o }),
  logout: (o) => request('POST', '/logout', undefined, o),

  listarAlumnos: (o) => request('GET', '/alumnos', undefined, o),
  crearAlumno: (d, o) => request('POST', '/alumno/crear', d, o),
  modificarAlumno: (id, d, o) => request('PATCH', `/alumno/modificar/${id}`, d, o),
  eliminarAlumno: (id, o) => request('DELETE', `/alumno/eliminar/${id}`, undefined, o),
  asignaturasDeAlumno: (id, o) => request('GET', `/alumno/${id}/asignaturas`, undefined, o),

  listarAsignaturas: (o) => request('GET', '/asignaturas', undefined, o),
  crearAsignatura: (d, o) => request('POST', '/asignatura/crear', d, o),
  modificarAsignatura: (id, d, o) => request('PATCH', `/asignatura/modificar/${id}`, d, o),
  eliminarAsignatura: (id, o) => request('DELETE', `/asignatura/eliminar/${id}`, undefined, o),
}
