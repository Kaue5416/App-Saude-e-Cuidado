-- Extensão para gerar UUIDs automaticamente no PostgreSQL
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Limpeza opcional caso esteja recriando tudo do zero
DROP TABLE IF EXISTS notificacoes CASCADE;
DROP TABLE IF EXISTS prontuarios_registros CASCADE;
DROP TABLE IF EXISTS avaliacoes CASCADE;
DROP TABLE IF EXISTS consultas CASCADE;
DROP TABLE IF EXISTS medicos CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- 1. USUARIOS (com suporte a RBAC: PACIENTE, MEDICO, ADMIN)
CREATE TABLE usuarios (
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

-- 2. MEDICOS (profissionais de saúde e veterinária)
CREATE TABLE medicos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(120) NOT NULL,
  especialidade VARCHAR(100) NOT NULL,
  tipo VARCHAR(20) NOT NULL DEFAULT 'Médico'
    CHECK (tipo IN ('Médico', 'Veterinário')),
  clinica VARCHAR(150) NOT NULL,
  registro_profissional VARCHAR(50),
  valor_consulta NUMERIC(10, 2) NOT NULL DEFAULT 150.00,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 3. CONSULTAS
CREATE TABLE consultas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  medico_id UUID NOT NULL REFERENCES medicos(id) ON DELETE CASCADE,
  data_consulta VARCHAR(10) NOT NULL, -- formato DD/MM/AAAA
  hora_consulta VARCHAR(5) NOT NULL,  -- formato HH:mm
  status VARCHAR(20) NOT NULL DEFAULT 'AGENDADO'
    CHECK (status IN ('AGENDADO', 'REAGENDADO', 'CANCELADO', 'CONCLUIDO')),
  observacoes TEXT,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 4. AVALIACOES (UC10)
CREATE TABLE avaliacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consulta_id UUID NOT NULL UNIQUE REFERENCES consultas(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nota INTEGER NOT NULL CHECK (nota >= 1 AND nota <= 5),
  comentario TEXT,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 5. PRONTUARIOS_REGISTROS (UC11)
CREATE TABLE prontuarios_registros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consulta_id UUID NOT NULL UNIQUE REFERENCES consultas(id) ON DELETE CASCADE,
  profissional_nome VARCHAR(120) NOT NULL,
  resumo_atendimento TEXT NOT NULL,
  prescricao_orientacoes TEXT,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 6. NOTIFICACOES (UC12)
CREATE TABLE notificacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo VARCHAR(120) NOT NULL,
  mensagem TEXT NOT NULL,
  lida BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Índices úteis para buscas frequentes
CREATE INDEX idx_consultas_usuario ON consultas(usuario_id);
CREATE INDEX idx_consultas_medico_data ON consultas(medico_id, data_consulta);
CREATE INDEX idx_notificacoes_usuario ON notificacoes(usuario_id);

-- Dados iniciais (seed) de profissionais para testar o app logo de cara
INSERT INTO medicos (nome, especialidade, tipo, clinica, registro_profissional, valor_consulta) VALUES
  ('Dra. Ana Beatriz', 'Clínico Geral', 'Médico', 'Clínica Vida Saúde', 'CRM-PE 12345', 180.00),
  ('Dr. Lucas Almeida', 'Cardiologia', 'Médico', 'Centro Médico Coração', 'CRM-PE 67890', 250.00),
  ('Dra. Marina Costa', 'Veterinária Geral', 'Veterinário', 'PetCare Clínica', 'CRMV-PE 4321', 140.00),
  ('Dr. Rafael Souza', 'Ortopedia Veterinária', 'Veterinário', 'VetMotion Hospital', 'CRMV-PE 8765', 220.00);