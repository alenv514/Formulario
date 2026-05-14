const path = require('path');

let db;
let isPostgres = false;

if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  db = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false } // Required for Supabase/Render
  });
  isPostgres = true;
  console.log('📦 Conectado a PostgreSQL (Supabase/Render)');
} else {
  const Database = require('better-sqlite3');
  const DB_PATH = path.join(__dirname, 'rfc_manager.db');
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  console.log('📦 Conectado a SQLite (Local)');
}

// ─── SCHEMA SQL ────────────────────────────────────────────────────────────────
const schemaSql = `
  CREATE TABLE IF NOT EXISTS users (
    id        SERIAL PRIMARY KEY,
    username  TEXT UNIQUE NOT NULL,
    password  TEXT NOT NULL,
    role      TEXT NOT NULL,
    nombre    TEXT
  );

  CREATE TABLE IF NOT EXISTS rfcs (
    id              TEXT PRIMARY KEY,
    uuid            TEXT UNIQUE NOT NULL,
    titulo          TEXT NOT NULL,
    solicitante     TEXT NOT NULL,
    departamento    TEXT,
    tipo_cambio     TEXT NOT NULL,
    prioridad       TEXT NOT NULL,
    descripcion     TEXT NOT NULL,
    analisis_impacto  TEXT,
    plan_rollout      TEXT,
    plan_backout      TEXT,
    recursos          TEXT,
    veredicto         TEXT,
    comentarios_cab   TEXT,
    aprobado_por      TEXT,
    fecha_aprobacion  TEXT,
    url_repositorio   TEXT,
    resultado_impl    TEXT,
    evidencias        TEXT,
    resultado_revision TEXT,
    observaciones_rev  TEXT,
    fecha_cierre      TEXT,
    lecciones_aprendidas TEXT,
    estado_final      TEXT,
    fase_actual       INTEGER NOT NULL DEFAULT 1,
    estado_id         INTEGER NOT NULL DEFAULT 1,
    github_issue_url  TEXT,
    github_issue_num  INTEGER,
    creado_en         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rfc_counter (
    year  INTEGER PRIMARY KEY,
    last  INTEGER NOT NULL DEFAULT 0
  );
`;

// Initialize schema if SQLite (Postgres will be initialized via Supabase SQL Editor usually, 
// but we can try to run it here too for convenience)
if (!isPostgres) {
  db.exec(schemaSql);
} else {
  // For Postgres, we use a simple wrapper to mimic better-sqlite3 sync-like API or just export the pool
  db.query(schemaSql).catch(err => console.error('Error al inicializar esquema PG:', err));
}

/**
 * Helper para ejecutar consultas de forma compatible entre SQLite y PG
 */
async function query(text, params) {
  if (isPostgres) {
    const res = await db.query(text, params);
    return res.rows;
  } else {
    return db.prepare(text).all(...(params || []));
  }
}

async function get(text, params) {
  if (isPostgres) {
    const res = await db.query(text, params);
    return res.rows[0];
  } else {
    return db.prepare(text).get(...(params || []));
  }
}

async function run(text, params) {
  if (isPostgres) {
    return await db.query(text, params);
  } else {
    return db.prepare(text).run(...(params || []));
  }
}

/**
 * Genera el próximo ID incremental: RFC-2026-001
 */
async function generateRfcId() {
  const year = new Date().getFullYear();
  if (isPostgres) {
    // Logic for PG using ON CONFLICT
    const res = await db.query(`
      INSERT INTO rfc_counter (year, last) VALUES ($1, 1)
      ON CONFLICT(year) DO UPDATE SET last = rfc_counter.last + 1
      RETURNING last
    `, [year]);
    const seq = String(res.rows[0].last).padStart(3, '0');
    return `RFC-${year}-${seq}`;
  } else {
    const row = db.prepare(`
      INSERT INTO rfc_counter (year, last) VALUES (?, 1)
      ON CONFLICT(year) DO UPDATE SET last = last + 1
      RETURNING last
    `).get(year);
    const seq = String(row.last).padStart(3, '0');
    return `RFC-${year}-${seq}`;
  }
}

module.exports = { db, query, get, run, generateRfcId, isPostgres };

