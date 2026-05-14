# 🔄 RFC Manager — ITIL Change Management System

Sistema profesional de gestión de solicitudes de cambio (RFC) basado en el flujo de 6 pasos de ITIL.

## 🚀 Características
- **Flujo ITIL Completo**: Envío, Planificación, Aprobación (CAB), Implementación, Revisión y Cierre.
- **Validación Crítica**: No permite el envío si el Plan de Backout está vacío.
- **Automatización**: Generación automática de Issues en GitHub al aprobar un cambio.
- **Gestión de Evidencias**: Carga de archivos y capturas durante la implementación.
- **Dashboard en Tiempo Real**: Estadísticas y seguimiento visual del estado de los cambios.
- **Diseño Premium**: Interfaz moderna con Glassmorphism, Steppers interactivos y feedback visual dinámico.

---

## 🛠️ Requisitos
- Node.js 18.x o superior
- npm

---

## 🏗️ Instalación y Ejecución

Para instalar y ejecutar todo el proyecto (Frontend + Backend) con un solo comando:

1. **Clonar e instalar dependencias:**
   ```bash
   # En la raíz del proyecto
   npm run install:all
   ```

2. **Configurar variables de entorno:**
   Crea un archivo `.env` en la carpeta `backend/` (puedes usar `.env.example` como base) y configura tu `GITHUB_PAT`, usuario y repositorio.

3. **Ejecutar en modo desarrollo:**
   ```bash
   # En la raíz del proyecto
   npm run dev
   ```
   - **Frontend**: http://localhost:5173
   - **Backend**: http://localhost:3001

---

## 🔑 Acceso Admin (CAB)
Para las secciones de **Aprobación**, se requiere contraseña de administrador.
- **Contraseña por defecto**: `admin123` (editable en `backend/.env`)

---

## 📂 Estructura del Proyecto
- `/frontend`: Aplicación React con Tailwind CSS v4.
- `/backend`: Servidor Express con SQLite y Octokit (GitHub API).
- `/backend/database.js`: Lógica de persistencia y esquema SQL.
- `/backend/github.js`: Integración de automatización con GitHub Issues.

---
© 2026 UTA — Manejo de Control de Cambios. Desarrollado para Nova Codice.
