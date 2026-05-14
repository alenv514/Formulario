const { db } = require('./database');

try {
  console.log('Migrando base de datos...');
  
  // Agregar columna departamento si no existe
  try {
    db.exec('ALTER TABLE rfcs ADD COLUMN departamento TEXT');
    console.log('✅ Columna "departamento" añadida.');
  } catch (e) {
    console.log('ℹ️ La columna "departamento" ya existe o no se pudo añadir.');
  }

  // Agregar columna estado_id si no existe
  try {
    db.exec('ALTER TABLE rfcs ADD COLUMN estado_id INTEGER NOT NULL DEFAULT 1');
    console.log('✅ Columna "estado_id" añadida.');
  } catch (e) {
    console.log('ℹ️ La columna "estado_id" ya existe o no se pudo añadir.');
  }

  console.log('Malla de base de datos actualizada correctamente.');
} catch (err) {
  console.error('❌ Error durante la migración:', err.message);
}
