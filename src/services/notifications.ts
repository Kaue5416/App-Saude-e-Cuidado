import { obterToken } from './authStorage';

const API_URL = 'http://10.30.233.205:3000/api'; //trocar o ip

// Tipo de uma notificação
export interface Notificacao {
  id: string;
  usuario_id: string;
  titulo: string;
  mensagem: string;
  lida: boolean;
  criado_em: string;
}

// Buscar notificações de um paciente
export async function buscarNotificacoes(usuarioId: string) {
  const token = await obterToken();

  const resposta = await fetch(
    `${API_URL}/notificacoes/${usuarioId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.error || 'Erro ao buscar notificações.');
  }

  return dados.notificacoes as Notificacao[];
}

// Marcar uma notificação como lida
export async function marcarNotificacaoComoLida(
  notificacaoId: string,
  usuarioId: string
) {
  const token = await obterToken();

  const resposta = await fetch(
    `${API_URL}/notificacoes/${notificacaoId}/lida`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        usuario_id: usuarioId,
      }),
    }
  );

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.error || 'Erro ao atualizar notificação.');
  }

  return dados.notificacao as Notificacao;
}

export async function enviarNotificacao(
  usuarioId: string,
  titulo: string,
  mensagem: string
) {
  const token = await obterToken();

  if (!token) {
    throw new Error('Usuário não autenticado.');
  }

  const res = await fetch(
    'https://sc-saude-consulta-api.onrender.com/api/notificacoes',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        usuario_id: usuarioId,
        titulo,
        mensagem,
      }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro ao enviar notificação.');
  }

  return data;
}