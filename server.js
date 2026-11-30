const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { pool } = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

const app = express();
app.use(cors());
app.use(express.json());

// Middleware de autenticação JWT
function autenticarToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  // Verifica se o token foi enviado
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      error: 'Acesso negado. Token não informado.'
    });
  }

  // Verifica se o token é válido
  jwt.verify(token, JWT_SECRET, (err, usuario) => {
    if (err) {
      return res.status(403).json({
        error: 'Token inválido ou expirado.'
      });
    }

    req.usuario = usuario;

    next();
  });
}

// Middleware de autorização por perfil (RBAC)
function autorizarPerfil(...perfisPermitidos) {
  return (req, res, next) => {
    if (!perfisPermitidos.includes(req.usuario.role)) {
      return res.status(403).json({
        error: 'Você não tem permissão para acessar este recurso.'
      });
    }

    next();
  };
}

// UC01 - Cadastrar Usuário
app.post('/api/usuarios/cadastro', async (req, res) => {
  try {
    const { nome, email, senha, telefone } = req.body;

    // Validar os campos obrigatórios
    if (!nome || !email || !senha) {
      return res.status(400).json({
        error: 'Nome, e-mail e senha são obrigatórios'
      });
    }

    // Criptografar a senha
    const senhaHash = await bcrypt.hash(senha, 10);

    const result = await pool.query(
      `INSERT INTO usuarios (nome, email, senha, telefone)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nome, email, telefone, role, criado_em`,
      [nome, email, senhaHash, telefone || null]
    );

    const usuario = result.rows[0];

    // Gerar token JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        role: usuario.role
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso',
      usuario,
      token
    });

  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        error: 'E-mail já cadastrado'
      });
    }

    console.error('Erro ao cadastrar usuário:', err);

    return res.status(500).json({
      error: 'Erro ao cadastrar usuário'
    });
  }
});

// UC01 - Login de Usuário
app.post('/api/usuarios/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        error: 'E-mail e senha são obrigatórios'
      });
    }

    // Buscar usuário pelo e-mail
    const result = await pool.query(
      `SELECT id, nome, email, senha, telefone, role
       FROM usuarios
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'E-mail ou senha inválidos'
      });
    }

    const usuario = result.rows[0];

    // Comparar senha informada com o hash salvo
    const senhaValida = await bcrypt.compare(
      senha,
      usuario.senha
    );

    if (!senhaValida) {
      return res.status(401).json({
        error: 'E-mail ou senha inválidos'
      });
    }

    // Gerar token JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        role: usuario.role
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Não enviar o hash da senha ao aplicativo
    delete usuario.senha;

    return res.json({
      message: 'Login realizado com sucesso',
      usuario,
      token
    });

  } catch (err) {
    console.error('Erro ao realizar login:', err);

    return res.status(500).json({
      error: 'Erro ao realizar login'
    });
  }
});

// Buscar dados do usuário autenticado
app.get('/api/usuarios/perfil', autenticarToken, async (req, res) => {
  try {
    console.log('ID recebido pelo token:', req.usuario.id);

    const result = await pool.query(
      `SELECT id, nome, email, telefone, role
       FROM usuarios
       WHERE id = $1`,
      [req.usuario.id]
    );

    console.log('Usuários encontrados:', result.rows.length);

    if (result.rows.length === 0) {
      console.log('Usuário não encontrado no banco:', req.usuario.id);

      return res.status(404).json({
        error: 'Usuário não encontrado.'
      });
    }

    console.log('Perfil carregado:', result.rows[0].email);

    return res.json(result.rows[0]);

  } catch (err) {
    console.error('Erro ao buscar usuário autenticado:', err);

    return res.status(500).json({
      error: 'Erro ao buscar dados do usuário.'
    });
  }
});

 // UC02 e UC07 - Listar Médicos e Filtrar por Especialidade
app.get('/api/medicos', async (req, res) => {
  try {
    const { especialidade } = req.query;

    let query = `
      SELECT
        id,
        nome,
        especialidade,
        tipo,
        clinica,
        registro_profissional,
        valor_consulta
      FROM medicos
    `;

    const params = [];

    // Filtrar pela especialidade, caso seja informada
    if (especialidade && String(especialidade).trim() !== '') {
      query += ` WHERE LOWER(especialidade) LIKE LOWER($1)`;
      params.push(`%${String(especialidade).trim()}%`);
    }

    query += ` ORDER BY nome ASC`;

    const result = await pool.query(query, params);

    return res.json(result.rows);

  } catch (err) {
    console.error('Erro ao buscar médicos:', err);

    return res.status(500).json({
      error: 'Erro ao buscar médicos'
    });
  }
});

// UC - Listar consultas do médico autenticado
app.get(
  '/api/medicos/minhas-consultas',
  autenticarToken,
  autorizarPerfil('MEDICO'),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT
            c.id,
            c.usuario_id,
            c.medico_id,
            c.data_hora,
            c.status,
            c.observacoes,
            u.nome AS paciente_nome,
            u.email AS paciente_email,
            u.telefone AS paciente_telefone,
            m.nome AS medico_nome,
            m.especialidade,
            m.tipo,
            m.clinica,
            m.valor_consulta
         FROM consultas c
         JOIN medicos m ON c.medico_id = m.id
         JOIN usuarios u ON c.usuario_id = u.id
         WHERE m.usuario_id = $1
         ORDER BY c.data_hora ASC`,
        [req.usuario.id]
      );

      return res.json(result.rows);
    } catch (err) {
      console.error('Erro ao buscar consultas do médico:', err);

      return res.status(500).json({
        error: 'Erro ao buscar consultas do médico'
      });
    }
  }
);


app.get(
  '/api/medicos/perfil',
  autenticarToken,
  autorizarPerfil('MEDICO'),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT
            m.id,
            m.nome,
            m.especialidade,
            m.tipo,
            m.clinica,
            m.registro_profissional,
            m.valor_consulta,
            u.email,
            u.telefone,
            u.foto_url
         FROM medicos m
         JOIN usuarios u ON m.usuario_id = u.id
         WHERE m.usuario_id = $1`,
        [req.usuario.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: 'Perfil do médico não encontrado.'
        });
      }

      return res.json(result.rows[0]);
    } catch (error) {
      console.error('Erro ao buscar perfil do médico:', error);

      return res.status(500).json({
        error: 'Erro ao buscar perfil do médico.'
      });
    }
  }
);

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
app.post('/api/consultas', autenticarToken, async (req, res) => {
  let client;
  try {
    const { usuario_id, medico_id, data_hora, observacoes } = req.body;

    if (usuario_id !== req.usuario.id) {
      return res.status(403).json({
        error: 'Você não pode agendar consultas para outro usuário.'
      });
    }

    client = await pool.connect();
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO consultas (usuario_id, medico_id, data_hora, observacoes)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [usuario_id, medico_id, data_hora, observacoes || null]
    );

    const consulta = result.rows[0];

    const medico = await client.query(
      'SELECT nome FROM medicos WHERE id = $1',
      [medico_id]
    );

    const nomeMedico = medico.rows[0]?.nome || 'o profissional';

    await client.query(
      `INSERT INTO notificacoes (usuario_id, titulo, mensagem)
       VALUES ($1, $2, $3)`,
      [
        usuario_id,
        'Consulta agendada',
        `Sua consulta com ${nomeMedico} foi agendada com sucesso.`
      ]
    );

    await client.query('COMMIT');

    return res.status(201).json(consulta);

  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Erro ao desfazer transação:', rollbackError);
      }
    }

    console.error('Erro ao agendar consulta:', err);
    return res.status(500).json({
      error: 'Erro ao agendar consulta'
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// 5. UC05 - Reagendar Consulta
app.put('/api/consultas/:id/reagendar', autenticarToken, async (req, res) => {
  let client;

  try {
    const { id } = req.params;
    const { nova_data_hora } = req.body;

    if (!nova_data_hora) {
      return res.status(400).json({
        error: 'A nova data e horário são obrigatórios.'
      });
    }

    client = await pool.connect();
    await client.query('BEGIN');

    // Verifica se a consulta pertence ao usuário autenticado
    const consulta = await client.query(
      `SELECT id, usuario_id, data_hora
       FROM consultas
       WHERE id = $1 AND usuario_id = $2
       FOR UPDATE`,
      [id, req.usuario.id]
    );

    if (consulta.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(404).json({
        error: 'Consulta não encontrada para este usuário.'
      });
    }

    // Registra a alteração no histórico
    await client.query(
      `INSERT INTO historico_consultas (
          consulta_id,
          usuario_id,
          data_hora_anterior,
          data_hora_nova,
          tipo_alteracao
       )
       VALUES ($1, $2, $3, $4, $5)`,
      [
        id,
        req.usuario.id,
        consulta.rows[0].data_hora,
        nova_data_hora,
        'REAGENDAMENTO'
      ]
    );

    // Atualiza a consulta
    const result = await client.query(
      `UPDATE consultas
       SET data_hora = $1, status = 'REAGENDADO'
       WHERE id = $2
       RETURNING *`,
      [nova_data_hora, id]
    );

    // Cria uma notificação para o paciente
    await client.query(
      `INSERT INTO notificacoes (usuario_id, titulo, mensagem)
       VALUES ($1, $2, $3)`,
      [
        consulta.rows[0].usuario_id,
        'Consulta reagendada',
        'Sua consulta foi reagendada com sucesso.'
      ]
    );

    await client.query('COMMIT');

    return res.json(result.rows[0]);

  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Erro ao desfazer transação:', rollbackError);
      }
    }

    console.error('Erro ao reagendar consulta:', err);

    if (err.code === '23505') {
      return res.status(409).json({
        error: 'Este horário já está ocupado para o médico.'
      });
    }

    return res.status(500).json({
      error: 'Erro ao reagendar consulta'
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// Concluir consulta (somente o médico responsável)
app.patch('/api/consultas/:id/concluir', autenticarToken, autorizarPerfil('MEDICO'), async (req, res) => {
  let client;

  try {
    const { id } = req.params;

    client = await pool.connect();
    await client.query('BEGIN');

    // Verifica se a consulta pertence ao médico autenticado
    const consulta = await client.query(
      `SELECT c.id, c.status, c.usuario_id
       FROM consultas c
       JOIN medicos m ON m.id = c.medico_id
       WHERE c.id = $1
       AND m.usuario_id = $2
       FOR UPDATE OF c`,
      [id, req.usuario.id]
    );

    if (consulta.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(404).json({
        error: 'Consulta não encontrada para este médico.'
      });
    }

    if (['CANCELADO', 'CONCLUIDO'].includes(consulta.rows[0].status)) {
      await client.query('ROLLBACK');

      return res.status(400).json({
        error: 'Esta consulta não pode ser concluída.'
      });
    }

    const result = await client.query(
      `UPDATE consultas
       SET status = 'CONCLUIDO'
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    // Cria uma notificação para o paciente
    await client.query(
      `INSERT INTO notificacoes (usuario_id, titulo, mensagem)
       VALUES ($1, $2, $3)`,
      [
        consulta.rows[0].usuario_id,
        'Consulta concluída',
        'Sua consulta foi concluída pelo profissional.'
      ]
    );

    await client.query('COMMIT');

    return res.json({
      message: 'Consulta concluída com sucesso.',
      consulta: result.rows[0]
    });

  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Erro ao desfazer transação:', rollbackError);
      }
    }

    console.error('Erro ao concluir consulta:', err);
    return res.status(500).json({
      error: 'Erro ao concluir consulta.'
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// 6. UC06 - Cancelar Consulta
app.delete('/api/consultas/:id', autenticarToken, async (req, res) => {
  let client;

  try {
    const { id } = req.params;

    client = await pool.connect();
    await client.query('BEGIN');

    // Verifica se a consulta pertence ao usuário autenticado
    const consulta = await client.query(
      `SELECT id, usuario_id
       FROM consultas
       WHERE id = $1 AND usuario_id = $2`,
      [id, req.usuario.id]
    );

    if (consulta.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(404).json({
        error: 'Consulta não encontrada para este usuário.'
      });
    }

    const result = await client.query(
      `UPDATE consultas
       SET status = 'CANCELADO'
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(404).json({
        error: 'Consulta não encontrada'
      });
    }

    // Cria uma notificação automática para o paciente
    await client.query(
      `INSERT INTO notificacoes (usuario_id, titulo, mensagem)
       VALUES ($1, $2, $3)`,
      [
        consulta.rows[0].usuario_id,
        'Consulta cancelada',
        'Sua consulta foi cancelada com sucesso.'
      ]
    );

    await client.query('COMMIT');

    return res.json({
      message: 'Consulta cancelada com sucesso',
      consulta: result.rows[0]
    });

  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Erro ao desfazer transação:', rollbackError);
      }
    }

    console.error('Erro ao cancelar consulta:', err);
    return res.status(500).json({
      error: 'Erro ao cancelar consulta'
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// 7. UC08 - Atualizar Perfil do Usuário
app.put('/api/usuarios/:id', autenticarToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, telefone } = req.body;

    if (id !== req.usuario.id) {
      return res.status(403).json({
        error: 'Você não pode atualizar o perfil de outro usuário.'
      });
    }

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

app.get('/api/consultas/usuario/:usuario_id', autenticarToken, async (req, res) => {
  try {
    const { usuario_id } = req.params;

    if (usuario_id !== req.usuario.id) {
      return res.status(403).json({
        error: 'Você não tem permissão para consultar estes agendamentos.'
      });
    }

    const result = await pool.query(
      `SELECT
          c.id,
          c.usuario_id,
          c.medico_id,
          c.data_hora,
          c.status,
          c.observacoes,
          m.nome AS medico_nome,
          m.especialidade,
          m.tipo,
          m.clinica,
          m.valor_consulta
       FROM consultas c
       INNER JOIN medicos m ON c.medico_id = m.id
       WHERE c.usuario_id = $1
       ORDER BY c.data_hora DESC`,
      [usuario_id]
    );

    return res.json(result.rows);

  } catch (erro) {
    console.error('Erro ao buscar consultas:', erro);

    return res.status(500).json({
      error: 'Erro ao buscar consultas'
    });
  }
});

// Consultar histórico de reagendamentos
app.get('/api/consultas/:id/historico', autenticarToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
          h.id,
          h.consulta_id,
          h.data_hora_anterior,
          h.data_hora_nova,
          h.tipo_alteracao,
          h.criado_em
       FROM historico_consultas h
       INNER JOIN consultas c ON h.consulta_id = c.id
       WHERE h.consulta_id = $1
       AND c.usuario_id = $2
       ORDER BY h.criado_em DESC`,
      [id, req.usuario.id]
    );

    return res.json(result.rows);

  } catch (erro) {
    console.error('Erro ao consultar histórico:', erro);

    return res.status(500).json({
      error: 'Erro ao consultar histórico'
    });
  }
});

async function criarTabelasAutomaticamente() {
  try {
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(sql);
      console.log('Tabelas verificadas/criadas com sucesso na base de dados!');
    }
  } catch (err) {
    console.error('Erro ao criar tabelas automaticamente:', err);
  }
}

app.post(
  '/api/avaliacoes',
  autenticarToken,
  autorizarPerfil('PACIENTE'),
  async (req, res) => {
  const { consulta_id, usuario_id, nota, comentario } = req.body;

  if (usuario_id !== req.usuario.id) {
    return res.status(403).json({
      error: 'Você não pode avaliar consultas de outro usuário.'
    });
  }

  if (!consulta_id || !usuario_id || !nota) {
    return res.status(400).json({
      error: 'Informe a consulta, o paciente e a nota.'
    });
  }

  if (!Number.isInteger(Number(nota)) || Number(nota) < 1 || Number(nota) > 5) {
    return res.status(400).json({
      error: 'A nota deve ser um número entre 1 e 5.'
    });
  }

  try {
    // Verifica se a consulta pertence ao paciente e foi concluída.
    const consulta = await pool.query(
      `SELECT id
       FROM consultas
       WHERE id = $1
       AND usuario_id = $2
       AND status = 'CONCLUIDO'`,
      [consulta_id, usuario_id]
    );

    if (consulta.rows.length === 0) {
      return res.status(404).json({
        error: 'Consulta não encontrada ou ainda não concluída.'
      });
    }

    // Registra a avaliação.
    const resultado = await pool.query(
      `INSERT INTO avaliacoes
       (consulta_id, usuario_id, nota, comentario)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [consulta_id, usuario_id, Number(nota), comentario || null]
    );

    return res.status(201).json({
      message: 'Avaliação registrada com sucesso!',
      avaliacao: resultado.rows[0]
    });

  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'Essa consulta já possui uma avaliação.'
      });
    }

    console.error('Erro ao registrar avaliação:', error);

    return res.status(500).json({
      error: 'Erro interno ao registrar avaliação.'
    });
  }
});

app.post(
  '/api/prontuarios',
  autenticarToken,
  autorizarPerfil('MEDICO', 'ADMIN'),
  async (req, res) => {
    const {
      consulta_id,
      resumo_atendimento,
      prescricao_orientacoes
    } = req.body;

    if (!consulta_id || !resumo_atendimento) {
      return res.status(400).json({
        error: 'Informe a consulta e o resumo do atendimento.'
      });
    }

    try {
      // Verifica se a consulta foi concluída e pertence ao médico
      let consulta;

      if (req.usuario.role === 'MEDICO') {
        consulta = await pool.query(
          `SELECT c.id, m.nome AS profissional_nome
           FROM consultas c
           JOIN medicos m ON m.id = c.medico_id
           WHERE c.id = $1
           AND c.status = 'CONCLUIDO'
           AND m.usuario_id = $2`,
          [consulta_id, req.usuario.id]
        );
      } else {
        consulta = await pool.query(
          `SELECT c.id, m.nome AS profissional_nome
           FROM consultas c
           JOIN medicos m ON m.id = c.medico_id
           WHERE c.id = $1
           AND c.status = 'CONCLUIDO'`,
          [consulta_id]
        );
      }

      if (consulta.rows.length === 0) {
        return res.status(404).json({
          error: 'Consulta não encontrada, não concluída ou sem autorização.'
        });
      }

      // Registra o prontuário usando o nome do profissional do banco
      const resultado = await pool.query(
        `INSERT INTO prontuarios
         (consulta_id, profissional_nome, resumo_atendimento, prescricao_orientacoes)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          consulta_id,
          consulta.rows[0].profissional_nome,
          resumo_atendimento,
          prescricao_orientacoes || null
        ]
      );

      return res.status(201).json({
        message: 'Prontuário registrado com sucesso!',
        prontuario: resultado.rows[0]
      });

    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({
          error: 'Essa consulta já possui um prontuário.'
        });
      }

      console.error('Erro ao registrar prontuário:', error);

      return res.status(500).json({
        error: 'Erro interno ao registrar prontuário.'
      });
    }
  }
);

app.post(
  '/api/notificacoes',
  autenticarToken,
  autorizarPerfil('ADMIN'),
  async (req, res) => {
  const { usuario_id, titulo, mensagem } = req.body;

  // Verifica os campos obrigatórios
  if (!usuario_id || !titulo || !mensagem) {
    return res.status(400).json({
      error: 'Informe o paciente, o título e a mensagem.'
    });
  }

  try {
    // Verifica se o paciente existe
    const usuario = await pool.query(
      'SELECT id FROM usuarios WHERE id = $1',
      [usuario_id]
    );

    if (usuario.rows.length === 0) {
      return res.status(404).json({
        error: 'Usuário não encontrado.'
      });
    }

    // Registra a notificação
    const resultado = await pool.query(
      `INSERT INTO notificacoes (usuario_id, titulo, mensagem)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [usuario_id, titulo, mensagem]
    );

    return res.status(201).json({
      message: 'Notificação registrada com sucesso!',
      notificacao: resultado.rows[0]
    });

  } catch (error) {
    console.error('Erro ao registrar notificação:', error);

    return res.status(500).json({
      error: 'Erro interno ao registrar notificação.'
    });
  }
});

app.get(
  '/api/notificacoes/:usuario_id',
  autenticarToken,
  async (req, res) => {
  const { usuario_id } = req.params;

  if (usuario_id !== req.usuario.id) {
    return res.status(403).json({
      error: 'Você não tem permissão para consultar estas notificações.'
    });
  }

  try {
    // Busca as notificações do paciente
    const resultado = await pool.query(
      `SELECT *
       FROM notificacoes
       WHERE usuario_id = $1
       ORDER BY criado_em DESC`,
      [usuario_id]
    );

    return res.status(200).json({
      message: 'Notificações encontradas!',
      notificacoes: resultado.rows
    });

  } catch (error) {
    console.error('Erro ao buscar notificações:', error);

    return res.status(500).json({
      error: 'Erro interno ao buscar notificações.'
    });
  }
});

app.patch(
  '/api/notificacoes/:id/lida',
  autenticarToken,
  async (req, res) => {
  const { id } = req.params;
  const { usuario_id } = req.body;

  if (usuario_id !== req.usuario.id) {
    return res.status(403).json({
      error: 'Você não pode alterar notificações de outro usuário.'
    });
  }

  if (!usuario_id) {
    return res.status(400).json({
      error: 'Informe o ID do paciente.'
    });
  }

  try {
    // Atualiza a notificação somente se pertencer ao paciente
    const resultado = await pool.query(
      `UPDATE notificacoes
       SET lida = TRUE
       WHERE id = $1
       AND usuario_id = $2
       RETURNING *`,
      [id, usuario_id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        error: 'Notificação não encontrada para este paciente.'
      });
    }

    return res.status(200).json({
      message: 'Notificação marcada como lida!',
      notificacao: resultado.rows[0]
    });

  } catch (error) {
    console.error('Erro ao atualizar notificação:', error);

    return res.status(500).json({
      error: 'Erro interno ao atualizar notificação.'
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  await criarTabelasAutomaticamente();
});