require('dotenv').config();

const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const multer   = require('multer');
const { v4: uuidv4 } = require('uuid');
const { query, get, run, generateRfcId, isPostgres } = require('./database');
const { createGitHubIssue } = require('./github');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ─────────────────────────────────────────────────────────────────
const allowedOrigins = ['http://localhost:5173'];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Multer (evidencias) ────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'uploads', req.params.uuid);
    require('fs').mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// ─── AUTH ───────────────────────────────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const loginSql = isPostgres 
      ? 'SELECT id, username, role, nombre FROM users WHERE username = $1 AND password = $2'
      : 'SELECT id, username, role, nombre FROM users WHERE username = ? AND password = ?';
    const user = await get(loginSql, [username, password]);
    
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function requireRole(roles) {
  return (req, res, next) => {
    const userRole = req.headers['x-user-role'];
    if (!userRole || !roles.includes(userRole)) {
      return res.status(403).json({ error: `Acceso denegado. Se requiere uno de los roles: ${roles.join(', ')}` });
    }
    next();
  };
}

function requireAdmin(req, res, next) {
  const userRole = req.headers['x-user-role'];
  if (userRole !== 'ADMIN') {
    return res.status(403).json({ error: 'Acceso denegado. Se requiere rol ADMIN.' });
  }
  next();
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

// ── GET /api/rfcs — Listar todos los RFC ──────────────────────────────────────
app.get('/api/rfcs', async (req, res) => {
  try {
    const { fase, tipo, prioridad } = req.query;
    let text = 'SELECT * FROM rfcs WHERE 1=1';
    const params = [];

    if (fase)      { text += ` AND fase_actual = ${isPostgres ? '$' + (params.length + 1) : '?'}`;  params.push(Number(fase)); }
    if (tipo)      { text += ` AND tipo_cambio = ${isPostgres ? '$' + (params.length + 1) : '?'}`;  params.push(tipo); }
    if (prioridad) { text += ` AND prioridad = ${isPostgres ? '$' + (params.length + 1) : '?'}`;    params.push(prioridad); }

    text += ' ORDER BY creado_en DESC';
    const rfcs = await query(text, params);
    res.json({ success: true, data: rfcs, total: rfcs.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/rfcs/:uuid — Obtener un RFC ──────────────────────────────────────
app.get('/api/rfcs/:uuid', async (req, res) => {
  try {
    const rfc = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    if (!rfc) return res.status(404).json({ error: 'RFC no encontrado' });
    if (rfc.evidencias) rfc.evidencias = typeof rfc.evidencias === 'string' ? JSON.parse(rfc.evidencias) : rfc.evidencias;
    res.json({ success: true, data: rfc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/rfcs — Crear nuevo RFC (SOLICITANTE) ──────────────────────────
app.post('/api/rfcs', requireRole(['SOLICITANTE', 'ADMIN']), async (req, res) => {
  try {
    const {
      titulo, solicitante, departamento, tipo_cambio, prioridad, descripcion,
      proyecto, razon_cambio, servicios_afectados, impacto_estimado,
      riesgos_identificados, plan_implementacion, plan_backout
    } = req.body;

    if (!titulo || !solicitante || !prioridad || !descripcion) {
      return res.status(400).json({ error: 'Campos obligatorios incompletos en Sección 1.' });
    }

    const uuid = uuidv4();
    const id   = await generateRfcId();

    const insertSql = isPostgres
      ? `INSERT INTO rfcs (
          id, uuid, titulo, proyecto, solicitante, departamento, tipo_cambio, prioridad,
          razon_cambio, descripcion, servicios_afectados, impacto_estimado, riesgos_identificados,
          plan_implementacion, plan_backout, fase_actual, estado_id
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 1, 1
        )`
      : `INSERT INTO rfcs (
          id, uuid, titulo, proyecto, solicitante, departamento, tipo_cambio, prioridad,
          razon_cambio, descripcion, servicios_afectados, impacto_estimado, riesgos_identificados,
          plan_implementacion, plan_backout, fase_actual, estado_id
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1
        )`;

    await run(insertSql, [
      id, uuid, titulo, proyecto || '', solicitante, departamento || '', tipo_cambio || 'Normal', prioridad, 
      razon_cambio || '', descripcion, servicios_afectados || '', impacto_estimado || '', 
      riesgos_identificados || '', plan_implementacion || '', plan_backout || ''
    ]);
    const rfc = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [uuid]);
    res.status(201).json({ success: true, data: rfc, message: `RFC ${id} creado y enviado a Análisis Técnico.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/rfcs/:uuid/planificacion — Guardar Sección 2 (PROGRAMADOR) ─────
app.patch('/api/rfcs/:uuid/planificacion', requireRole(['PROGRAMADOR', 'ADMIN']), async (req, res) => {
  try {
    const { analisis_impacto, plan_rollout, plan_backout, recursos } = req.body;
    const rfc = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    if (!rfc) return res.status(404).json({ error: 'RFC no encontrado' });

    if (!plan_backout || plan_backout.trim().length < 20) {
      return res.status(400).json({ 
        error: 'El "Plan de Backout" es obligatorio y debe tener al menos 20 caracteres para ser enviado a aprobación.' 
      });
    }

    if (!analisis_impacto || !plan_rollout || !recursos) {
      return res.status(400).json({ error: 'Todos los campos de Planificación son obligatorios.' });
    }

    const sql = `
      UPDATE rfcs SET
        analisis_impacto = ?, plan_rollout = ?, plan_backout = ?, recursos = ?,
        fase_actual = 3, estado_id = 3
      WHERE uuid = ?
    `.replace(/\?/g, () => isPostgres ? `$${++count || (count=1)}` : '?'); // Simple placeholder replacer
    
    // Manual fix for the placeholder replacer above
    let pCount = 0;
    const finalSql = `
      UPDATE rfcs SET
        analisis_impacto = ${isPostgres ? '$1' : '?'}, 
        plan_rollout = ${isPostgres ? '$2' : '?'}, 
        plan_backout = ${isPostgres ? '$3' : '?'}, 
        recursos = ${isPostgres ? '$4' : '?'},
        fase_actual = 3, 
        estado_id = 3
      WHERE uuid = ${isPostgres ? '$5' : '?'}
    `;

    await run(finalSql, [analisis_impacto, plan_rollout, plan_backout, recursos, req.params.uuid]);

    const updated = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    res.json({ success: true, data: updated, message: 'Planificación completada y enviada a Aprobación.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/rfcs/:uuid/aprobacion — Veredicto (Admin only) ─────────────────
app.patch('/api/rfcs/:uuid/aprobacion', requireAdmin, async (req, res) => {
  try {
    const { veredicto, comentarios_cab, aprobado_por } = req.body;

    if (!['Aprobado', 'Rechazado'].includes(veredicto)) {
      return res.status(400).json({ error: 'Veredicto inválido.' });
    }

    const rfc = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    if (!rfc) return res.status(404).json({ error: 'RFC no encontrado' });
    if (rfc.fase_actual < 2) {
      return res.status(400).json({ error: 'El RFC debe completar Planificación antes de la Aprobación.' });
    }

    const nuevaFase = veredicto === 'Aprobado' ? 4 : 1;
    const nuevoEstado = veredicto === 'Aprobado' ? 4 : 3;
    
    const sql = `
      UPDATE rfcs SET
        veredicto = ${isPostgres ? '$1' : '?'}, 
        comentarios_cab = ${isPostgres ? '$2' : '?'}, 
        aprobado_por = ${isPostgres ? '$3' : '?'},
        fecha_aprobacion = ${isPostgres ? 'CURRENT_DATE' : "date('now')"},
        fase_actual = ${isPostgres ? '$4' : '?'}, 
        estado_id = ${isPostgres ? '$5' : '?'}
      WHERE uuid = ${isPostgres ? '$6' : '?'}
    `;
    await run(sql, [veredicto, comentarios_cab || '', aprobado_por || 'CAB', nuevaFase, nuevoEstado, req.params.uuid]);

    const updated = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    let githubResult = null;

    if (veredicto === 'Aprobado') {
      try {
        const { issueUrl, issueNumber } = await createGitHubIssue(updated);
        const ghSql = `UPDATE rfcs SET github_issue_url = ${isPostgres ? '$1' : '?'}, github_issue_num = ${isPostgres ? '$2' : '?'} WHERE uuid = ${isPostgres ? '$3' : '?'}`;
        await run(ghSql, [issueUrl, issueNumber, req.params.uuid]);
        githubResult = { issueUrl, issueNumber };
      } catch (ghErr) {
        githubResult = { error: ghErr.message };
        console.error('[GitHub] Error al crear Issue:', ghErr.message);
      }
    }

    const final = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    res.json({
      success: true,
      data: final,
      github: githubResult,
      message: `RFC ${veredicto} correctamente.`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/rfcs/:uuid/implementacion — Sección 4 ─────────────────────────
app.patch('/api/rfcs/:uuid/implementacion', async (req, res) => {
  try {
    const { url_repositorio, resultado_impl } = req.body;
    const rfc = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    if (!rfc) return res.status(404).json({ error: 'RFC no encontrado' });

    const sql = `
      UPDATE rfcs SET
        url_repositorio = ${isPostgres ? '$1' : '?'}, 
        resultado_impl = ${isPostgres ? '$2' : '?'},
        fase_actual = 5, 
        estado_id = 5
      WHERE uuid = ${isPostgres ? '$3' : '?'}
    `;
    await run(sql, [url_repositorio || '', resultado_impl || '', req.params.uuid]);

    const updated = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    res.json({ success: true, data: updated, message: 'Implementación guardada.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/rfcs/:uuid/evidencias — Subir archivos ──────────────────────────
app.post('/api/rfcs/:uuid/evidencias', upload.array('files', 10), async (req, res) => {
  try {
    const rfc = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    if (!rfc) return res.status(404).json({ error: 'RFC no encontrado' });

    const existing = rfc.evidencias ? (typeof rfc.evidencias === 'string' ? JSON.parse(rfc.evidencias) : rfc.evidencias) : [];
    const newFiles = req.files.map(f => ({
      filename: f.filename,
      originalname: f.originalname,
      size: f.size,
      url: `/uploads/${req.params.uuid}/${f.filename}`,
    }));
    const all = [...existing, ...newFiles];

    const sql = `UPDATE rfcs SET evidencias = ${isPostgres ? '$1' : '?'} WHERE uuid = ${isPostgres ? '$2' : '?'}`;
    await run(sql, [JSON.stringify(all), req.params.uuid]);

    res.json({ success: true, files: newFiles, message: `${newFiles.length} archivo(s) subido(s).` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/rfcs/:uuid/revision — Sección 5 ───────────────────────────────
app.patch('/api/rfcs/:uuid/revision', async (req, res) => {
  try {
    const { resultado_revision, observaciones_rev } = req.body;
    const rfc = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    if (!rfc) return res.status(404).json({ error: 'RFC no encontrado' });

    const sql = `
      UPDATE rfcs SET
        resultado_revision = ${isPostgres ? '$1' : '?'}, 
        observaciones_rev = ${isPostgres ? '$2' : '?'},
        fase_actual = 6, 
        estado_id = 6
      WHERE uuid = ${isPostgres ? '$3' : '?'}
    `;
    await run(sql, [resultado_revision || '', observaciones_rev || '', req.params.uuid]);

    const updated = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    res.json({ success: true, data: updated, message: 'Revisión guardada.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/rfcs/:uuid/cierre — Sección 6 ──────────────────────────────────
app.patch('/api/rfcs/:uuid/cierre', async (req, res) => {
  try {
    const { lecciones_aprendidas, estado_final } = req.body;
    const rfc = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    if (!rfc) return res.status(404).json({ error: 'RFC no encontrado' });

    if (!['Exitoso', 'Fallido', 'Parcial'].includes(estado_final)) {
      return res.status(400).json({ error: 'Estado final inválido.' });
    }

    const sql = `
      UPDATE rfcs SET
        lecciones_aprendidas = ${isPostgres ? '$1' : '?'}, 
        estado_final = ${isPostgres ? '$2' : '?'},
        fecha_cierre = ${isPostgres ? 'CURRENT_DATE' : "date('now')"}, 
        fase_actual = 6
      WHERE uuid = ${isPostgres ? '$3' : '?'}
    `;
    await run(sql, [lecciones_aprendidas || '', estado_final, req.params.uuid]);

    const updated = await get(`SELECT * FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    res.json({ success: true, data: updated, message: `RFC cerrado con estado: ${estado_final}.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/rfcs/:uuid — Eliminar RFC (Admin) ─────────────────────────────
app.delete('/api/rfcs/:uuid', requireAdmin, async (req, res) => {
  try {
    const result = await run(`DELETE FROM rfcs WHERE uuid = ${isPostgres ? '$1' : '?'}`, [req.params.uuid]);
    const changes = isPostgres ? result.rowCount : result.changes;
    if (changes === 0) return res.status(404).json({ error: 'RFC no encontrado' });
    res.json({ success: true, message: 'RFC eliminado.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/stats — Dashboard stats ──────────────────────────────────────────
app.get('/api/stats', async (req, res) => {
  try {
    const totalRow = await get('SELECT COUNT(*) as c FROM rfcs');
    const total = Number(totalRow.c);
    
    const by_fase = await query('SELECT fase_actual, COUNT(*) as c FROM rfcs GROUP BY fase_actual');
    const by_tipo = await query('SELECT tipo_cambio, COUNT(*) as c FROM rfcs GROUP BY tipo_cambio');
    const by_prio = await query('SELECT prioridad, COUNT(*) as c FROM rfcs GROUP BY prioridad');
    
    const aprRow = await get("SELECT COUNT(*) as c FROM rfcs WHERE veredicto = 'Aprobado'");
    const rechRow = await get("SELECT COUNT(*) as c FROM rfcs WHERE veredicto = 'Rechazado'");
    
    res.json({ 
      success: true, 
      data: { 
        total, 
        aprobados: Number(aprRow.c), 
        rechazados: Number(rechRow.c), 
        by_fase, 
        by_tipo, 
        by_prio 
      } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Health check ───────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// ── Start ──────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 RFC Manager API corriendo en puerto ${PORT}`);
  if (process.env.FRONTEND_URL) console.log(`👉 CORS habilitado para: ${process.env.FRONTEND_URL}`);
});

