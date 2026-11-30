require('dotenv').config();

const bcrypt = require('bcryptjs');
const { pool } = require('./db');

const medicos = [
  {
    nome: 'Dra. Ana Beatriz',
    email: 'ana@sc.com',
    senha: 'Ana@123456',
    registro: 'CRM-PE 12345',
  },
  {
    nome: 'Dr. Lucas Almeida',
    email: 'lucas@sc.com',
    senha: 'Lucas@123456',
    registro: 'CRM-PE 67890',
  },
  {
    nome: 'Dra. Marina Costa',
    email: 'marina@sc.com',
    senha: 'Marina@123456',
    registro: 'CRMV-PE 4321',
  },
  {
    nome: 'Dr. Rafael Souza',
    email: 'rafael@sc.com',
    senha: 'Rafael@123456',
    registro: 'CRMV-PE 8765',
  },
];

async function criarContasMedicos() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const medico of medicos) {
      const resultadoMedico = await client.query(
        `SELECT id
         FROM medicos
         WHERE registro_profissional = $1`,
        [medico.registro]
      );

      if (resultadoMedico.rows.length === 0) {
        throw new Error(`Médico não encontrado: ${medico.nome}`);
      }

      const medicoId = resultadoMedico.rows[0].id;

      const resultadoUsuario = await client.query(
        `SELECT id FROM usuarios WHERE email = $1`,
        [medico.email]
      );

      let usuarioId;

      if (resultadoUsuario.rows.length > 0) {
        usuarioId = resultadoUsuario.rows[0].id;
      } else {
        const senhaHash = await bcrypt.hash(medico.senha, 10);

        const novoUsuario = await client.query(
          `INSERT INTO usuarios (nome, email, senha, role)
           VALUES ($1, $2, $3, 'MEDICO')
           RETURNING id`,
          [medico.nome, medico.email, senhaHash]
        );

        usuarioId = novoUsuario.rows[0].id;
      }

      await client.query(
        `UPDATE medicos
         SET usuario_id = $1
         WHERE id = $2`,
        [usuarioId, medicoId]
      );

      console.log(`Conta vinculada: ${medico.nome}`);
    }

    await client.query('COMMIT');
    console.log('Contas dos quatro médicos configuradas!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Erro ao criar contas:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

criarContasMedicos();