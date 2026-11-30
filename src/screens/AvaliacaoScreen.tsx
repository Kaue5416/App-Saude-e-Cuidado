import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { criarAvaliacao } from '../services/avaliacoes';

interface Props {
  consultaId: string;
  usuarioId: string;
  medicoNome: string;
  voltar: () => void;
}

export const AvaliacaoScreen: React.FC<Props> = ({
  consultaId,
  usuarioId,
  medicoNome,
  voltar,
}) => {
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleEnviarAvaliacao = async () => {
    if (!consultaId || !usuarioId) {
      Alert.alert('Erro', 'Não foi possível identificar a consulta.');
      return;
    }

    try {
      setEnviando(true);

      await criarAvaliacao({
        consulta_id: consultaId,
        usuario_id: usuarioId,
        nota,
        comentario: comentario.trim(),
      });

      Alert.alert(
        'Sucesso',
        'Sua avaliação foi registrada!',
        [{ text: 'OK', onPress: voltar }]
      );
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível enviar sua avaliação.'
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Avaliar profissional</Text>

      <Text style={styles.profissional}>{medicoNome}</Text>

      <Text style={styles.subtitle}>
        Como foi seu atendimento?
      </Text>

      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((estrela) => (
          <TouchableOpacity
            key={estrela}
            onPress={() => setNota(estrela)}
          >
            <Text style={styles.star}>
              {estrela <= nota ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.notaText}>
        Nota selecionada: {nota} de 5
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Conte como foi sua experiência..."
        value={comentario}
        onChangeText={setComentario}
        multiline
        numberOfLines={5}
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleEnviarAvaliacao}
        disabled={enviando}
      >
        <Text style={styles.buttonText}>
          {enviando ? 'Enviando...' : 'Enviar avaliação'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={voltar}
      >
        <Text style={styles.backText}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 15,
  },
  profissional: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00897B',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
    marginTop: 25,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 15,
  },
  star: {
    fontSize: 42,
    color: '#FFB300',
    marginHorizontal: 5,
  },
  notaText: {
    textAlign: 'center',
    color: '#666666',
    marginTop: 8,
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 10,
    padding: 15,
    minHeight: 120,
    fontSize: 15,
  },
  button: {
    backgroundColor: '#00897B',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  backButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  backText: {
    color: '#00897B',
    fontWeight: 'bold',
  },
});
