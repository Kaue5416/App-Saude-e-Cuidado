-- ============================================
-- BANCO DE DADOS: S&C - SAÚDE E CONSULTA
-- ============================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. TABELA DE USUÁRIOS
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    telefone VARCHAR(30),
    foto_url TEXT,
    role VARCHAR(20) NOT NULL DEFAULT 'PACIENTE'
        CHECK (role IN ('PACIENTE', 'MEDICO', 'ADMIN')),
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 2. TABELA DE MÉDICOS
CREATE TABLE IF NOT EXISTS medicos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID UNIQUE REFERENCES usuarios(id) ON DELETE SET NULL,
    nome VARCHAR(120) NOT NULL,
    especialidade VARCHAR(100) NOT NULL,
    tipo VARCHAR(20) NOT NULL DEFAULT 'Médico'
        CHECK (tipo IN ('Médico', 'Veterinário')),
    clinica VARCHAR(150) NOT NULL,
    registro_profissional VARCHAR(50),
    valor_consulta NUMERIC(10, 2) NOT NULL DEFAULT 150.00
        CHECK (valor_consulta >= 0),
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 3. TABELA DE CONSULTAS
CREATE TABLE IF NOT EXISTS consultas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    medico_id UUID NOT NULL REFERENCES medicos(id) ON DELETE RESTRICT,
    data_hora TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'AGENDADO'
        CHECK (
            status IN (
                'AGENDADO',
                'REAGENDADO',
                'CANCELADO',
                'CONCLUIDO'
            )
        ),
    observacoes TEXT,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Impede dois agendamentos ativos para o mesmo médico
-- no mesmo horário. Consultas canceladas não bloqueiam o horário.
CREATE UNIQUE INDEX IF NOT EXISTS idx_consulta_horario_ativo
ON consultas(medico_id, data_hora)
WHERE status <> 'CANCELADO';

-- 4. TABELA DE AVALIAÇÕES
CREATE TABLE IF NOT EXISTS avaliacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consulta_id UUID NOT NULL UNIQUE
        REFERENCES consultas(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL
        REFERENCES usuarios(id) ON DELETE CASCADE,
    nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
    comentario TEXT,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 5. TABELA DE PRONTUÁRIOS
CREATE TABLE IF NOT EXISTS prontuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consulta_id UUID NOT NULL UNIQUE
        REFERENCES consultas(id) ON DELETE CASCADE,
    profissional_nome VARCHAR(120) NOT NULL,
    resumo_atendimento TEXT NOT NULL,
    prescricao_orientacoes TEXT,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 6. TABELA DE NOTIFICAÇÕES
CREATE TABLE IF NOT EXISTS notificacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL
        REFERENCES usuarios(id) ON DELETE CASCADE,
    titulo VARCHAR(120) NOT NULL,
    mensagem TEXT NOT NULL,
    lida BOOLEAN NOT NULL DEFAULT FALSE,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================
-- ÍNDICES PARA MELHORAR AS CONSULTAS
-- ============================================

CREATE INDEX IF NOT EXISTS idx_consultas_usuario
ON consultas(usuario_id);

CREATE INDEX IF NOT EXISTS idx_consultas_medico_data
ON consultas(medico_id, data_hora);

CREATE INDEX IF NOT EXISTS idx_avaliacoes_usuario
ON avaliacoes(usuario_id);

CREATE INDEX IF NOT EXISTS idx_notificacoes_usuario
ON notificacoes(usuario_id);

CREATE INDEX IF NOT EXISTS idx_notificacoes_nao_lidas
ON notificacoes(usuario_id, lida);
