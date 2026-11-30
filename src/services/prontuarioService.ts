import { obterToken } from './authStorage';

const API_URL = 'http://10.30.233.205:3000/api';//trocar o ip

export async function registrarProntuario(
  consulta_id: string,
  resumo_atendimento: string,
  prescricao_orientacoes: string
) {
  const token = await obterToken();

  if (!token) {
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  const response = await fetch(`${API_URL}/prontuarios`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      consulta_id,
      resumo_atendimento,
      prescricao_orientacoes,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao registrar prontuário.');
  }

  return data;
}
