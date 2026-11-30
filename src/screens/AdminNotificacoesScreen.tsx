import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { enviarNotificacao } from '../services/notifications';

interface Props {
  voltar: () => void;
}

export const AdminNotificacoesScreen: React.FC<Props> = ({ voltar }) => {
  const [usuarioId, setUsuarioId] = useState('');
  const [titulo, setTitulo] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEnviar = async () => {
    if (!usuarioId.trim() || !titulo.trim() || !mensagem.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    try {
      setLoading(true);

      await enviarNotificacao(
        usuarioId.trim(),
        titulo.trim(),
        mensagem.trim()
      );

      Alert.alert('Sucesso', 'Notificação enviada!');
      setUsuarioId('');
      setTitulo('');
      setMensagem('');
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível enviar a notificação.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Enviar Notificação</Text>

      <Text style={styles.label}>ID do paciente</Text>
      <TextInput
        style={styles.input}
        value={usuarioId}
        onChangeText={setUsuarioId}
        placeholder="Digite o ID do usuário"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Título</Text>
      <TextInput
        style={styles.input}
        value={titulo}
        onChangeText={setTitulo}
        placeholder="Título da notificação"
      />

      <Text style={styles.label}>Mensagem</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={mensagem}
        onChangeText={setMensagem}
        placeholder="Digite a mensagem"
        multiline
        numberOfLines={5}
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleEnviar}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Enviar Notificação</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={voltar}>
        <Text style={styles.backText}>Voltar ao Painel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 30,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 18,
  },
  textArea: {
    height: 120,
  },
  button: {
    backgroundColor: '#00897B',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  backText: {
    color: '#00897B',
    fontSize: 15,
    fontWeight: 'bold',
  },
});