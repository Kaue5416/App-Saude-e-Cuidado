const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.100.181.205:3000/api';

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
    const res = await fetch(`${API_URL}/consultas/usuario/${usuarioId}`);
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
  const res = await fetch(`${API_URL}/consultas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao criar agendamento');
  return data;
}

export async function reagendarConsultaApi(id: string, novaDataHora: string) {
  const res = await fetch(`${API_URL}/consultas/${id}/reagendar`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nova_data_hora: novaDataHora }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao reagendar consulta');
  return data;
}

export async function cancelarConsultaApi(id: string) {
  const res = await fetch(`${API_URL}/consultas/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erro ao cancelar consulta');
  return data;
}