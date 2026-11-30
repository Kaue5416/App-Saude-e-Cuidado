import * as SecureStore from 'expo-secure-store';

// Salvar o token JWT no dispositivo
export async function salvarToken(token: string) {
  await SecureStore.setItemAsync('token_jwt', token);
}

// Recuperar o token armazenado
export async function obterToken() {
  return await SecureStore.getItemAsync('token_jwt');
}

// Remover o token ao sair da conta
export async function removerToken() {
  await SecureStore.deleteItemAsync('token_jwt');
}