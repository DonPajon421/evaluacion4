# Evaluación IV · Programación Backend (TI3041)

API RESTful con **Django REST Framework** para registrar alumnos y las asignaturas que aprobaron en cada semestre.

- Proyecto: `evaluacion4`
- App: `alumnos_app`
- Base de datos: MariaDB (`evaluacion4`)
- Autenticación: token de DRF (`Authorization: Token <clave>`)

---

## Requisitos

- Python 3.12 o superior
- MariaDB en ejecución
- Dependencias (`requirements.txt`): `Django`, `djangorestframework`, `mysqlclient`, `python-dotenv`

## Instalación

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

1. Crear la base de datos en MariaDB:
   ```sql
   CREATE DATABASE evaluacion4 CHARACTER SET utf8mb4;
   ```
2. Crear el archivo `.env` a partir de `.env.example` y completar los valores (ver **Configuración**).
3. Aplicar migraciones, crear el usuario para el login y levantar el servidor:
   ```bash
   python manage.py migrate
   python manage.py createsuperuser
   python manage.py runserver
   ```

La API queda en `http://127.0.0.1:8000`. Los alumnos y asignaturas se cargan a través de la API (no con `INSERT`).

## Configuración

### Variables de entorno (`.env`)

Los datos sensibles no están en el código: `settings.py` los lee desde un archivo `.env` con `python-dotenv`.
El `.env` está en `.gitignore` y **no se sube** al repositorio; en su lugar se incluye `.env.example`.

| Variable | Uso | Ejemplo |
|---|---|---|
| `DJANGO_SECRET_KEY` | Clave secreta de Django (obligatoria) | *(generar, ver abajo)* |
| `DJANGO_DEBUG` | Modo debug (`True` solo en desarrollo) | `True` |
| `DJANGO_ALLOWED_HOSTS` | Hosts permitidos, separados por coma | `127.0.0.1,localhost` |
| `DB_NAME` | Nombre de la base de datos | `evaluacion4` |
| `DB_USER` | Usuario de MariaDB | `root` |
| `DB_PASSWORD` | Contraseña de MariaDB | |
| `DB_HOST` | Servidor de MariaDB | `localhost` |
| `DB_PORT` | Puerto de MariaDB | `3306` |

Generar una clave secreta nueva:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

### `settings.py`

- `INSTALLED_APPS`: `rest_framework`, `rest_framework.authtoken` y `alumnos_app`.
- `REST_FRAMEWORK`:
  - `DEFAULT_AUTHENTICATION_CLASSES`: `TokenAuthentication`
  - `DEFAULT_PERMISSION_CLASSES`: `IsAuthenticated` (todo protegido por defecto; solo `/login` usa `AllowAny`)
  - `DEFAULT_THROTTLE_RATES`: `login: 10/minute`
- `DATABASES`: motor `django.db.backends.mysql` (`mysqlclient`), con `charset utf8mb4` y modo estricto (`STRICT_TRANS_TABLES`).
- Idioma `es-cl`, zona horaria `America/Santiago`.

---

## Modelos (`alumnos_app/models.py`)

**Alumno** (tabla `alumno`)

| Campo | Tipo | Restricción |
|---|---|---|
| `id` | int | PK (AutoField) |
| `rut` | varchar(12) | UNIQUE, NOT NULL |
| `nombres` | varchar(100) | NOT NULL |
| `apellidos` | varchar(100) | NOT NULL |
| `email` | varchar(100) | NOT NULL, formato de correo (`EmailField`) |
| `carrera` | varchar(100) | NOT NULL |

**AsignaturaSemestre** (tabla `asignatura_semestre`)

| Campo | Tipo | Restricción |
|---|---|---|
| `id` | int | PK (AutoField) |
| `codigo` | varchar(10) | NOT NULL |
| `nombre` | varchar(100) | NOT NULL |
| `semestre` | varchar(6) | NOT NULL (ej: `2026-2`) |
| `nota_final` | decimal(2,1) | NOT NULL, entre 4.0 y 7.0 (`MinValueValidator` / `MaxValueValidator` + `CHECK` en la BD) |
| `alumno_id` | int | FK a `alumno`, `on_delete=CASCADE` |

- Unicidad compuesta `(alumno, codigo)`: un alumno no puede repetir el código de una asignatura.
- Si se elimina un alumno, se eliminan sus asignaturas (CASCADE).

---

## Autenticación

Todas las vistas están en `alumnos_app/views.py` con `@api_view` y `@permission_classes`.
Todas las URLs están en `evaluacion4/urls.py`, sin `include` y sin `/` final.

| Método | Ruta | Vista | Respuestas |
|---|---|---|---|
| POST | `/login` | `login` | 200 con `token`, `usuario` y `user_id` · 400 si falta `username` o `password` · 401 credenciales inválidas |
| POST | `/logout` | `logout` | 202 y elimina el token del usuario |

- Sin token, cualquier ruta protegida responde **401**.
- Un método no permitido responde **405**.
- El token se envía en el header: `Authorization: Token <clave>`.

## Endpoints del CRUD

Todos requieren el token. Un `ModelSerializer` por modelo en `alumnos_app/serializers.py`.

### Alumno

| Método | Ruta | Vista | Respuestas |
|---|---|---|---|
| POST / PUT | `/alumno/crear` | `crear_alumno` | 201 creado · 400 faltan datos, RUT repetido o email inválido |
| GET | `/alumnos` | `listar_alumnos` | 200 lista de alumnos |
| GET | `/alumno/<id>/asignaturas` | `asignaturas_de_alumno` | 200 asignaturas aprobadas (lista vacía si no tiene) · 404 alumno no existe |
| PATCH | `/alumno/modificar/<id>` | `modificar_alumno` | 200 modificado (cambios parciales) · 400 datos inválidos · 404 no existe |
| DELETE | `/alumno/eliminar/<id>` | `eliminar_alumno` | 204 eliminado junto a sus asignaturas · 404 no existe |

### AsignaturaSemestre

El alumno se envía en el campo `alumno`, con su id.

| Método | Ruta | Vista | Respuestas |
|---|---|---|---|
| POST / PUT | `/asignatura/crear` | `crear_asignatura` | 201 creada · 400 faltan datos, nota fuera de 4.0 a 7.0, alumno inexistente o código repetido para el alumno |
| GET | `/asignaturas` | `listar_asignaturas` | 200 lista de asignaturas aprobadas |
| PATCH | `/asignatura/modificar/<id>` | `modificar_asignatura` | 200 modificada (cambios parciales) · 400 datos inválidos (ej: nota 8.0) · 404 no existe |
| DELETE | `/asignatura/eliminar/<id>` | `eliminar_asignatura` | 204 eliminada · 404 no existe |

### Ejemplos de cuerpo (JSON)

```json
POST /login
{ "username": "admin", "password": "********" }

POST /alumno/crear
{ "rut": "12345678-9", "nombres": "Ana", "apellidos": "Pérez", "email": "ana@inacapmail.cl", "carrera": "Ingeniería en Informática" }

POST /asignatura/crear
{ "codigo": "TI3041", "nombre": "Programación Backend", "semestre": "2026-2", "nota_final": 6.5, "alumno": 1 }

PATCH /asignatura/modificar/1
{ "nota_final": 7.0 }
```

---

## Pruebas

### Front de verificación

Front del docente: <https://github.com/enriquepalaciosc/pbe_u4_evaluacion4_front>

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`, iniciar sesión con el superusuario y usar la pestaña **Verificador**
(marcar *"Probar logout al final"* para incluir `POST /logout`). Vite reenvía `/api/...` a `http://127.0.0.1:8000`,
por lo que no se necesita `django-cors-headers`.

### Bruno / Postman

1. `POST http://127.0.0.1:8000/login` con `username` y `password` en el body (JSON) → copiar el `token`.
2. En el resto de las peticiones agregar el header `Authorization: Token <token>`.

---

## Seguridad

### Herramienta de IA utilizada

**Claude** (Anthropic), modelo Claude Opus 5.5, en claude.ai.

### Prompt

> Tengo una API REST en Django con Django REST Framework y MariaDB, con autenticación por token (TokenAuthentication
> e IsAuthenticated por defecto), un /login que entrega el token y un /logout que lo elimina. En el settings.py tengo
> la SECRET_KEY y las credenciales de la base de datos escritas directamente (usuario root sin contraseña) y DEBUG=True.
> Analiza la seguridad de la API y dime cómo puedo mejorarla. Luego, entrégame recomendaciones concretas y dime cuáles
> puedo implementar sin cambiar los endpoints ni los códigos HTTP que responde.

### Recomendaciones obtenidas

1. **Sacar la `SECRET_KEY` y las credenciales de la base de datos del código** y leerlas desde variables de entorno (`python-dotenv` + archivo `.env` fuera del repositorio). Si la clave ya se subió a GitHub, generar una nueva, porque queda en el historial.
2. **Limitar los intentos de login (throttling)** para frenar ataques de fuerza bruta contra las contraseñas; al superar el límite, responder 429.
3. **No dejar `DEBUG=True` ni `ALLOWED_HOSTS` abierto fuera de desarrollo**: con debug activo, Django muestra trazas con rutas, variables y consultas internas.
4. **Declarar los campos explícitos en los serializers** (no `fields = '__all__'`), para controlar qué datos se exponen y cuáles se pueden escribir.
5. **Responder el mismo mensaje cuando el usuario no existe y cuando la contraseña es incorrecta**, para no revelar qué usuarios están registrados.
6. **Usar un usuario de MariaDB propio del proyecto**, con contraseña y permisos solo sobre la base `evaluacion4`, en lugar de `root` sin contraseña.
7. **En producción, servir la API solo por HTTPS** (`SECURE_SSL_REDIRECT`, HSTS), porque el token viaja en un header y podría interceptarse.
8. **Los tokens de DRF no expiran**: en un sistema real conviene agregar expiración o usar JWT con vida corta. El logout de esta API ya elimina el token.

### Recomendaciones implementadas

Ninguna cambia los endpoints ni los códigos HTTP pedidos (el verificador del front pasa completo).

| N.° | Recomendación | Archivo(s) | Motivo |
|---|---|---|---|
| 1 | `SECRET_KEY` y credenciales de la BD en variables de entorno con `python-dotenv`; clave secreta regenerada | `evaluacion4/settings.py`, `.env.example`, `.gitignore` | La clave secreta y la contraseña de la base de datos no quedan publicadas en GitHub. |
| 2 | Throttling del login: 10 intentos por minuto por IP; el siguiente responde 429 | `alumnos_app/views.py` (`LoginThrottle`), `evaluacion4/settings.py` (`DEFAULT_THROTTLE_RATES`) | Evita probar contraseñas por fuerza bruta contra `/login`. |
| 3 | `DEBUG` y `ALLOWED_HOSTS` leídos desde el `.env` (por defecto `DEBUG=False`) | `evaluacion4/settings.py`, `.env.example` | Permite apagar el modo debug y restringir los hosts sin modificar el código. |
| 4 | Campos explícitos en cada `ModelSerializer` | `alumnos_app/serializers.py` | Solo se exponen y aceptan los campos del modelo relacional. |
| 5 | Mensaje único `"Credenciales inválidas"` (401) para usuario inexistente o contraseña incorrecta | `alumnos_app/views.py` (`login`) | No permite averiguar qué nombres de usuario existen. |

Las recomendaciones 6, 7 y 8 no se implementaron porque corresponden a un despliegue en producción (servidor, certificado HTTPS, usuarios de la BD) o cambiarían el funcionamiento de los tokens que pide la evaluación.