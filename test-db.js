const { pool } = require('./db');

async function testarConexao() {
  try {
    const res = await pool.query('SELECT NOW()');

    console.log('Conexão bem-sucedida com o Neon!');
    console.log('Hora atual:', res.rows[0].now);
  } catch (err) {
    console.error('Erro ao conectar:', err);
  }
}

testarConexao();