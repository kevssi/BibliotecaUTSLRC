const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',     // Cambia según tu configuración
  user: 'root',          // Usuario de tu BD
  password: '',
  database: 'BibliotecaUTSLRC', // Nombre de tu BD

});

module.exports = pool;
