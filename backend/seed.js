const { db } = require('./database');

const users = [
  { username: 'solicitante', password: '123', role: 'SOLICITANTE', nombre: 'Juan Solicitante' },
  { username: 'programador', password: '123', role: 'PROGRAMADOR', nombre: 'Pedro Programador' },
  { username: 'admin', password: '123', role: 'ADMIN', nombre: 'Ana Admin' }
];

const insert = db.prepare('INSERT OR IGNORE INTO users (username, password, role, nombre) VALUES (?, ?, ?, ?)');

users.forEach(u => {
  insert.run(u.username, u.password, u.role, u.nombre);
});

console.log('Usuarios inicializados correctamente.');
