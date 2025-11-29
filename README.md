# QualityCheck AI

Sistema de evaluación de calidad de software basado en ISO 25010, ISO 9126, CMMI y OWASP.

## Requisitos Previos

- Python 3.8+
- Node.js 16+
- Redis (Debe estar ejecutándose en localhost:6379)

## Instalación Automática

El sistema ya ha sido configurado. Para iniciarlo, simplemente ejecute el archivo:

`start_system.bat`

Esto abrirá 3 ventanas:
1. Servidor Django (Backend)
2. Worker Celery (Procesamiento en segundo plano)
3. Servidor Vite (Frontend)

## Acceso

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:8000/api/v1/](http://localhost:8000/api/v1/)
- **Admin**: [http://localhost:8000/admin/](http://localhost:8000/admin/)

## Estructura del Proyecto

- `backend/`: API Django Rest Framework
    - `apps/core`: Autenticación
    - `apps/projects`: Gestión de proyectos y repositorios
    - `apps/evaluator`: Motor de análisis y tareas Celery
    - `apps/reports`: Generación de informes
- `frontend/`: Aplicación React + Vite + TailwindCSS

## Uso

1. Ingrese al Dashboard.
2. Haga clic en "New Scan".
3. Ingrese el nombre del proyecto y seleccione el tipo.
4. Elija la fuente (URL, Git o Archivo ZIP).
5. Inicie la evaluación.
6. Espere a que el sistema procese y vea los resultados en el detalle del proyecto.
