const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { pool } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// 1. UC01 - Cadastrar Usuário
app.post('/api/usuarios/cadastro', async (req, res) => {
  try {
    const { nome, email, senha, telefone } = req.body;
    const result = await pool.query(
      `INSERT INTO usuarios (nome, email, senha, telefone)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nome, email, telefone, criado_em`,
      [nome, email, senha, telefone || null]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'E-mail já cadastrado' });
    }
    console.error('Erro ao cadastrar usuário:', err);
    return res.status(500).json({ error: 'Erro ao cadastrar usuário' });
  }
});

// UC01 (Complemento) - Login de Usuário
app.post('/api/usuarios/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    const result = await pool.query(
      `SELECT id, nome, email, telefone
       FROM usuarios
       WHERE email = $1 AND senha = $2`,
      [email, senha]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos' });
    }
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao realizar login:', err);
    return res.status(500).json({ error: 'Erro ao realizar login' });
  }
});

// 2. UC02 & UC07 - Listar Médicos / Filtrar por Especialidade
app.get('/api/medicos', async (req, res) => {
  try {
    const { especialidade } = req.query;
    let query = 'SELECT id, nome, especialidade, crm, valor_consulta FROM medicos';
    const params = [];

    if (especialidade && String(especialidade).trim() !== '') {
      query += ' WHERE LOWER(especialidade) LIKE LOWER($1)';
      params.push(`%${String(especialidade).trim()}%`);
    }

    query += ' ORDER BY nome ASC';
    const result = await pool.query(query, params);
    return res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar médicos:', err);
    return res.status(500).json({ error: 'Erro ao buscar médicos' });
  }
});

// 3. UC03 - Obter Horários Ocupados de um Médico em um Dia (YYYY-MM-DD)
app.get('/api/medicos/:medico_id/horarios', async (req, res) => {
  try {
    const { medico_id } = req.params;
    const { data } = req.query;

    const result = await pool.query(
      `SELECT data_hora
       FROM consultas
       WHERE medico_id = $1
         AND DATE(data_hora) = $2
         AND status != 'CANCELADO'`,
      [medico_id, data]
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar horários:', err);
    return res.status(500).json({ error: 'Erro ao buscar horários' });
  }
});

// 4. UC04 - Criar Novo Agendamento
app.post('/api/consultas', async (req, res) => {
  try {
    const { usuario_id, medico_id, data_hora, observacoes } = req.body;
    const result = await pool.query(
      `INSERT INTO consultas (usuario_id, medico_id, data_hora, observacoes)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [usuario_id, medico_id, data_hora, observacoes || null]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao agendar consulta:', err);
    return res.status(500).json({ error: 'Erro ao agendar consulta' });
  }
});

// 5. UC05 - Reagendar Consulta
app.put('/api/consultas/:id/reagendar', async (req, res) => {
  try {
    const { id } = req.params;
    const { nova_data_hora } = req.body;
    const result = await pool.query(
      `UPDATE consultas
       SET data_hora = $1, status = 'REAGENDADO'
       WHERE id = $2
       RETURNING *`,
      [nova_data_hora, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Consulta não encontrada' });
    }
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao reagendar consulta:', err);
    return res.status(500).json({ error: 'Erro ao reagendar consulta' });
  }
});

// 6. UC06 - Cancelar Consulta
app.delete('/api/consultas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `UPDATE consultas
       SET status = 'CANCELADO'
       WHERE id = $1
       RETURNING *`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Consulta não encontrada' });
    }
    return res.json({ message: 'Consulta cancelada com sucesso', consulta: result.rows[0] });
  } catch (err) {
    console.error('Erro ao cancelar consulta:', err);
    return res.status(500).json({ error: 'Erro ao cancelar consulta' });
  }
});

// 7. UC08 - Atualizar Perfil do Usuário
app.put('/api/usuarios/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, telefone } = req.body;
    const result = await pool.query(
      `UPDATE usuarios
       SET nome = COALESCE($1, nome),
           telefone = COALESCE($2, telefone)
       WHERE id = $3
       RETURNING id, nome, email, telefone`,
      [nome, telefone, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    return res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao atualizar perfil:', err);
    return res.status(500).json({ error: 'Erro ao atualizar perfil' });
  }
});

// 8. UC09 - Listar Consultas do Usuário
app.get('/api/consultas/usuario/:usuario_id', async (req, res) => {
  try {
    const { usuario_id } = req.params;
    const result = await pool.query(
      `SELECT c.id, c.data_hora, c.status, c.observacoes,
              m.id AS medico_id, m.nome AS medico_nome,
              m.especialidade, m.valor_consulta
       FROM consultas c
       JOIN medicos m ON c.medico_id = m.id
       WHERE c.usuario_id = $1
       ORDER BY c.data_hora DESC`,
      [usuario_id]
    );
    return res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar consultas:', err);
    return res.status(500).json({ error: 'Erro ao buscar consultas' });
  }
});

async function criarTabelasAutomaticamente() {
  try {
    const schemaPath = path.join(__dirname, 'database', 'Schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(sql);
      console.log('Tabelas verificadas/criadas com sucesso na base de dados!');
    }
  } catch (err) {
    console.error('Erro ao criar tabelas automaticamente:', err);
  }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  await criarTabelasAutomaticamente();
});