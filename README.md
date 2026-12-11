# Gestor de Incidencias de Soporte Informático

Aplicación para registrar y dar seguimiento a los problemas informáticos que reportan los usuarios de una organización. Controla **usuarios**, **equipos**, **técnicos** e **incidencias**, con su prioridad, estado y solución.

Autor: Lewis Reyes · Proyecto final · ITLA

## Tecnologías

- **Backend:** ASP.NET Core Web API (.NET 10), Entity Framework Core, Swagger
- **Base de datos:** SQL Server (en un contenedor de Docker)
- **Frontend:** JavaScript puro (HTML, CSS y módulos ES), sin frameworks

## Arquitectura

Es una arquitectura **distribuida en n capas**: el frontend y el backend son aplicaciones independientes que se comunican por HTTP con JSON, y el backend se separa en cuatro capas con dependencias en un solo sentido.

```mermaid
flowchart LR
    Cliente["client-js (JavaScript)"] -->|HTTP / JSON| API
    API --> Application
    Application --> Infrastructure
    Infrastructure --> Domain
    Infrastructure -->|Entity Framework Core| BD[(SQL Server)]
```

| Capa | Responsabilidad |
|---|---|
| `GestorIncidencias.API` | Controladores REST, configuración, Swagger y CORS. Solo recibe peticiones y devuelve respuestas. |
| `GestorIncidencias.Application` | Lógica de negocio: servicios, contratos (interfaces), DTOs, validaciones y la respuesta genérica `ServiceResult<T>`. |
| `GestorIncidencias.Infrastructure` | Acceso a datos: `DataContext`, migraciones, repositorio genérico y repositorios específicos. |
| `GestorIncidencias.Domain` | Entidades del dominio. No depende de ninguna otra capa. |
| `client-js` | Interfaz web que consume la API. |

### Patrones de diseño utilizados

- **Repository:** `IBaseRepository<T>` / `BaseRepository<T>` (genérico) y repositorios específicos para usuarios e incidencias.
- **Service Layer:** los controladores solo llaman a servicios; la lógica vive en la capa de aplicación.
- **DTO:** la API recibe y devuelve únicamente DTOs, nunca entidades.
- **Inyección de dependencias:** todos los servicios y repositorios se registran en `Program.cs`.
- **Result:** `ServiceResult<T>` estandariza todas las respuestas (`success`, `message`, `data`, `statusCode`).

## Estructura del repositorio

```
GestorIncidencias.slnx
GestorIncidencias.API/              Controllers, Program.cs, appsettings.json
GestorIncidencias.Application/      Contract, Core, Dtos, Services
GestorIncidencias.Domain/           Entities
GestorIncidencias.Infrastructure/   Context, Core, Interfaces, Migrations, Repositories
client-js/                          index.html, usuarios.html, equipos.html, tecnicos.html, css, js
```

## Modelo de datos

```mermaid
classDiagram
    class Usuario {
        +int Id
        +string Nombre
        +string Departamento
        +string Correo
    }
    class Equipo {
        +int Id
        +string Codigo
        +string Tipo
        +string Estado
    }
    class Tecnico {
        +int Id
        +string Nombre
        +string Especialidad
    }
    class Incidencia {
        +int Id
        +string Descripcion
        +string Prioridad
        +string Estado
        +DateTime FechaReporte
        +string Solucion
        +int UsuarioId
        +int EquipoId
        +int TecnicoId
    }
    Usuario "1" --> "0..*" Incidencia : reporta
    Equipo "1" --> "0..*" Incidencia : es afectado en
    Tecnico "0..1" --> "0..*" Incidencia : atiende
```

El técnico de una incidencia es opcional: una incidencia recién reportada todavía no tiene técnico asignado.

## Validaciones

| Entidad | Reglas |
|---|---|
| Usuario | Nombre obligatorio (2 a 100 caracteres). Departamento obligatorio (hasta 100). Correo obligatorio, con formato válido, hasta 150 caracteres y único. No se puede eliminar si tiene incidencias. |
| Equipo | Código obligatorio (hasta 30) y único. Tipo obligatorio (hasta 50). Estado: `Operativo`, `En reparación` o `Fuera de servicio`. No se puede eliminar si tiene incidencias. |
| Técnico | Nombre obligatorio (2 a 100). Especialidad obligatoria (hasta 100). No se puede eliminar si tiene incidencias asignadas. |
| Incidencia | Descripción obligatoria (5 a 500). Prioridad: `Baja`, `Media` o `Alta`. El usuario y el equipo deben existir. Al crearla queda en estado `Abierta` con la fecha actual. Al actualizar: estado `Abierta`, `En proceso` o `Cerrada`; la solución (hasta 1000) es obligatoria para cerrarla; el técnico, si se indica, debe existir. |

## API

Todas las respuestas tienen la forma `{ "success": true, "message": "", "data": ..., "statusCode": 200 }`.

| Recurso | Operaciones |
|---|---|
| `/api/usuarios` | `GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| `/api/equipos` | `GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| `/api/tecnicos` | `GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| `/api/incidencias` | `GET` (admite `?estado=Abierta`), `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |

La documentación interactiva está en `/swagger`.

## Cómo ejecutarlo

**Requisitos:** .NET 10 SDK, Docker y Python 3 (o la extensión Live Server de VS Code).

1. **Base de datos** (SQL Server en Docker):

   ```bash
   docker run -d --name sql_gestor -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=Gestor-Dev-2026" -p 127.0.0.1:1433:1433 mcr.microsoft.com/mssql/server:2019-latest
   ```

   Si el contenedor ya existe, basta con `docker start sql_gestor`.

2. **Crear las tablas** con las migraciones:

   ```bash
   dotnet tool install --global dotnet-ef
   dotnet ef database update --project GestorIncidencias.Infrastructure --startup-project GestorIncidencias.API
   ```

3. **API:**

   ```bash
   dotnet run --project GestorIncidencias.API
   ```

   Queda en `http://localhost:5036` (Swagger en `/swagger`). La cadena de conexión está en `GestorIncidencias.API/appsettings.json`.

4. **Cliente** (en otra terminal):

   ```bash
   python3 -m http.server 5500 --directory client-js
   ```

   Abrir `http://localhost:5500`.

## Ramas del repositorio

| Rama | Contenido |
|---|---|
| `main` | Vacía (entrega de la tarea 1) |
| `develop` | API con DTOs y conexión a base de datos (tarea 2) |
| `tarea-3` | Capas Domain e Infrastructure |
| `tarea-4` | Se agrega la capa Application |
| `proyecto-final` | Proyecto completo con el frontend |
