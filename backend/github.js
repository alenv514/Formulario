const { Octokit } = require('@octokit/rest');

/**
 * Crea una Issue en GitHub cuando un RFC es aprobado.
 * @param {Object} rfc - El objeto RFC completo
 * @returns {Object} - { issueUrl, issueNumber } o lanza error
 */
async function createGitHubIssue(rfc) {
  const pat   = process.env.GITHUB_PAT;
  const owner = process.env.GITHUB_OWNER;
  const repo  = process.env.GITHUB_REPO;

  if (!pat || !owner || !repo) {
    throw new Error('Variables de entorno de GitHub no configuradas (GITHUB_PAT, GITHUB_OWNER, GITHUB_REPO)');
  }

  const octokit = new Octokit({ auth: pat });

  const prioridad_emoji = {
    'Baja':    '🟢',
    'Media':   '🟡',
    'Alta':    '🟠',
    'Crítica': '🔴',
  };

  const body = `
## 📋 RFC: ${rfc.id} — ${rfc.titulo}

| Campo              | Valor                    |
|--------------------|--------------------------|
| **ID RFC**         | \`${rfc.id}\`            |
| **Solicitante**    | ${rfc.solicitante}       |
| **Tipo de Cambio** | ${rfc.tipo_cambio}       |
| **Prioridad**      | ${prioridad_emoji[rfc.prioridad] || ''} ${rfc.prioridad} |
| **Fase Actual**    | Implementación (4/6)     |
| **Aprobado por**   | ${rfc.aprobado_por || 'CAB'} |
| **Fecha Aprobación** | ${rfc.fecha_aprobacion || new Date().toISOString().split('T')[0]} |

---

### 📝 Descripción
${rfc.descripcion}

---

### 🔍 Análisis de Impacto
${rfc.analisis_impacto || '_No especificado_'}

---

### 🚀 Plan de Rollout
${rfc.plan_rollout || '_No especificado_'}

---

### 🔙 Plan de Backout (Rollback)
${rfc.plan_backout || '_No especificado_'}

---

### 🧰 Recursos Necesarios
${rfc.recursos || '_No especificado_'}

---

### 💬 Comentarios del CAB
${rfc.comentarios_cab || '_Sin comentarios_'}

---

> 🤖 *Issue generada automáticamente por RFC Manager (ITIL Change Management System)*
`;

  const response = await octokit.rest.issues.create({
    owner,
    repo,
    title: `[RFC] ${rfc.id}: ${rfc.titulo}`,
    body,
    labels: ['RFC', rfc.tipo_cambio, `Prioridad: ${rfc.prioridad}`],
  });

  return {
    issueUrl:    response.data.html_url,
    issueNumber: response.data.number,
  };
}

module.exports = { createGitHubIssue };
