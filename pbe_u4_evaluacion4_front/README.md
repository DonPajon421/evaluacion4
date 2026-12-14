# Front Evaluación IV · Programación Backend (TI3041)

Front en **Vite + React** para comprobar tu backend Django de la Evaluación IV
(`evaluacion4` / `alumnos_app`). No hay que modificarlo: solo levantarlo y usarlo.

## Requisitos

- Node.js 20 o superior
- Tu backend corriendo en `http://127.0.0.1:8000` (`python manage.py runserver`)
- Un usuario creado con `python manage.py createsuperuser`

## Levantar

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`.

> No necesitas instalar `django-cors-headers`: Vite reenvía las llamadas
> `/api/...` a Django (ver `vite.config.js`).
>
> Si tu Django corre en otro puerto:
> - PowerShell: `$env:BACKEND="http://127.0.0.1:8001"; npm run dev`
> - CMD: `set BACKEND=http://127.0.0.1:8001 && npm run dev`

## Qué trae

| Pestaña | Qué hace |
|---|---|
| Login | `POST /login`. Guarda el token y lo envía como `Authorization: Token <clave>` |
| Alumnos | Listar, crear, editar (PATCH parcial), eliminar y ver sus asignaturas aprobadas |
| Asignaturas | Listar, registrar, editar (PATCH parcial) y eliminar asignaturas aprobadas |
| Verificador | Prueba automática de todos los endpoints y sus códigos HTTP |

El panel **Peticiones** (derecha) muestra cada llamada con su código HTTP.
Haz clic en una fila para ver lo que se envió (→) y lo que respondió el backend (←).

## Verificador

Crea un alumno y asignaturas de prueba, revisa los códigos esperados y borra lo que creó.
Marca **"Probar logout al final"** para probar también `POST /logout` (cierra tu sesión).

Que todo salga ✓ **no es la nota**: el docente revisa además el código, los modelos y la configuración.

## Endpoints que consume

| Método | Ruta |
|---|---|
| POST | `/login` |
| POST | `/logout` |
| GET | `/alumnos` |
| POST / PUT | `/alumno/crear` |
| PATCH | `/alumno/modificar/<id>` |
| DELETE | `/alumno/eliminar/<id>` |
| GET | `/alumno/<id>/asignaturas` |
| GET | `/asignaturas` |
| POST / PUT | `/asignatura/crear` |
| PATCH | `/asignatura/modificar/<id>` |
| DELETE | `/asignatura/eliminar/<id>` |
