const API_URL = 'http://10.30.233.205:3000/api'; //trocar o ip
import { obterToken } from './authStorage';

async function getAuthHeaders() {
  const token = await obterToken();

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function loginUsuario(email: string, senha: string) {
  const res = await fetch(`${API_URL}/usuarios/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, senha }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao fazer login');
  return data;
}

export async function cadastrarUsuario(nome: string, email: string, senha: string, telefone?: string) {
  const res = await fetch(`${API_URL}/usuarios/cadastro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome, email, senha, telefone }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao cadastrar');
  return data;
}

export async function getMedicos(especialidade?: string) {
  try {
    let url = `${API_URL}/medicos`;
    if (especialidade && especialidade.trim() !== '') {
      url += `?especialidade=${encodeURIComponent(especialidade.trim())}`;
    }
    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro ao buscar médicos');
    return await res.json();
  } catch (error) {
    console.error('Erro ao buscar médicos:', error);
    return [];
  }
}

export async function getConsultasUsuario(usuarioId: string) {
  try {
    const headers = await getAuthHeaders();

    const res = await fetch(`${API_URL}/consultas/usuario/${usuarioId}`, {
      headers,
    });

    if (!res.ok) throw new Error('Erro ao buscar consultas');

    return await res.json();
  } catch (error) {
    console.error('Erro ao buscar consultas:', error);
    return [];
  }
}

export async function criarConsulta(dados: {
  usuario_id: string;
  medico_id: string;
  data_hora: string;
  observacoes?: string;
}) {
  const headers = await getAuthHeaders();

  const res = await fetch(`${API_URL}/consultas`, {
    method: 'POST',
    headers,
    body: JSON.stringify(dados),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro ao criar agendamento');
  }

  return data;
}

export async function reagendarConsultaApi(id: string, novaDataHora: string) {
  const headers = await getAuthHeaders();

  const res = await fetch(`${API_URL}/consultas/${id}/reagendar`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ nova_data_hora: novaDataHora }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro ao reagendar consulta');
  }

  return data;
}

export async function cancelarConsultaApi(id: string) {
  const headers = await getAuthHeaders();

  const res = await fetch(`${API_URL}/consultas/${id}`, {
    method: 'DELETE',
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro ao cancelar consulta');
  }

  return data;
}

export async function getConsultasMedico() {
  const headers = await getAuthHeaders();

  const res = await fetch(`${API_URL}/medicos/minhas-consultas`, {
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro ao buscar consultas do médico');
  }

  return data;
}

export async function getPerfilMedico() {
  const headers = await getAuthHeaders();

  const res = await fetch(`${API_URL}/medicos/perfil`, {
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro ao buscar perfil do médico');
  }

  return data;
}

export async function concluirConsulta(consultaId: string) {
  const headers = await getAuthHeaders();

  const res = await fetch(`${API_URL}/consultas/${consultaId}/concluir`, {
    method: 'PATCH',
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro ao concluir consulta');
  }

  return data;
}

export async function getPerfilUsuario() {
  const headers = await getAuthHeaders();

  const res = await fetch(`${API_URL}/usuarios/perfil`, {
    method: 'GET',
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro ao recuperar sessão do usuário.');
  }

  return data;
}

export async function getHistoricoConsulta(consultaId: string) {
  const headers = await getAuthHeaders();

  const resposta = await fetch(
    `${API_URL}/consultas/${consultaId}/historico`,
    {
      method: 'GET',
      headers,
    }
  );

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.error || 'Erro ao buscar histórico');
  }

  return dados;
}