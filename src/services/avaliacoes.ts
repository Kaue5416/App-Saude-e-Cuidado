import { obterToken } from './authStorage';

const API_URL = 'http://10.30.233.205:3000/api'; //trocar o ip

// Enviar avaliação para o servidor
export async function criarAvaliacao(dados: {
  consulta_id: string;
  usuario_id: string;
  nota: number;
  comentario: string;
}) {
  const token = await obterToken();

  const resposta = await fetch(`${API_URL}/avaliacoes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(dados),
  });

  const resultado = await resposta.json();

  if (!resposta.ok) {
    throw new Error(
      resultado.error || 'Não foi possível registrar a avaliação.'
    );
  }

  return resultado;
}