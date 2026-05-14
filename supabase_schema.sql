-- SCRIPT DE MIGRACIÓN PARA SUPABASE (POSTGRESQL)
-- Copia y pega esto en el SQL Editor de tu proyecto en Supabase

-- 1. Tabla de Usuarios
CREATE TABLE IF NOT EXISTS users (
    id        SERIAL PRIMARY KEY,
    username  TEXT UNIQUE NOT NULL,
    password  TEXT NOT NULL,
    role      TEXT NOT NULL CHECK(role IN ('SOLICITANTE', 'PROGRAMADOR', 'ADMIN')),
    nombre    TEXT
);

-- 2. Tabla de RFCs
CREATE TABLE IF NOT EXISTS rfcs (
    id              TEXT PRIMARY KEY,
    uuid            TEXT UNIQUE NOT NULL,
    titulo          TEXT NOT NULL,
    solicitante     TEXT NOT NULL,
    departamento    TEXT,
    tipo_cambio     TEXT NOT NULL CHECK(tipo_cambio IN ('Estándar','Normal','Emergencia')),
    prioridad       TEXT NOT NULL CHECK(prioridad IN ('Baja','Media','Alta','Crítica')),
    descripcion     TEXT NOT NULL,
    analisis_impacto  TEXT,
    plan_rollout      TEXT,
    plan_backout      TEXT,
    recursos          TEXT,
    veredicto         TEXT CHECK(veredicto IN ('Aprobado','Rechazado',NULL)),
    comentarios_cab   TEXT,
    aprobado_por      TEXT,
    fecha_aprobacion  DATE,
    url_repositorio   TEXT,
    resultado_impl    TEXT,
    evidencias        TEXT, -- Guardado como JSON string
    resultado_revision TEXT,
    observaciones_rev  TEXT,
    fecha_cierre      DATE,
    lecciones_aprendidas TEXT,
    estado_final      TEXT CHECK(estado_final IN ('Exitoso','Fallido','Parcial',NULL)),
    fase_actual       INTEGER NOT NULL DEFAULT 1,
    estado_id         INTEGER NOT NULL DEFAULT 1,
    github_issue_url  TEXT,
    github_issue_num  INTEGER,
    creado_en         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Contador (para IDs incrementales)
CREATE TABLE IF NOT EXISTS rfc_counter (
    year  INTEGER PRIMARY KEY,
    last  INTEGER NOT NULL DEFAULT 0
);

-- 4. Usuarios iniciales (opcional)
-- INSERT INTO users (username, password, role, nombre) VALUES ('admin', 'admin123', 'ADMIN', 'Administrador');
