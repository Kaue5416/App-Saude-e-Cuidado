import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { registrarProntuario } from '../services/prontuarioService';

interface Props {
  consultas: any[];
}

export const MedicoProntuariosScreen: React.FC<Props> = ({
  consultas,
}) => {
  const consultasConcluidas = consultas.filter(
    (consulta) => consulta.status === 'CONCLUIDO'
  );

  const [consultaSelecionada, setConsultaSelecionada] = useState<string | null>(null);
  const [resumo, setResumo] = useState('');
  const [prescricao, setPrescricao] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvarProntuario() {
    if (!resumo.trim()) {
      Alert.alert('Atenção', 'Informe o resumo do atendimento.');
      return;
    }

    if (!consultaSelecionada) {
      return;
    }

    try {
      setSalvando(true);

      await registrarProntuario(
        consultaSelecionada,
        resumo,
        prescricao
      );

      Alert.alert('Sucesso', 'Prontuário registrado com sucesso!');

      setConsultaSelecionada(null);
      setResumo('');
      setPrescricao('');
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível registrar o prontuário.'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Prontuários</Text>

      <Text style={styles.subtitle}>
        Consultas concluídas que podem ter registros de atendimento.
      </Text>

      <FlatList
        data={consultasConcluidas}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Nenhuma consulta concluída encontrada.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.patient}>
              Paciente: {item.paciente_nome}
            </Text>

            <Text style={styles.info}>
              Data: {new Date(item.data_hora).toLocaleDateString('pt-BR')}
            </Text>

            <Text style={styles.info}>
              Status: {item.status}
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => {
                setConsultaSelecionada(item.id);
                setResumo('');
                setPrescricao('');
              }}
            >
              <Text style={styles.buttonText}>
                Registrar prontuário
              </Text>
            </TouchableOpacity>

            {consultaSelecionada === item.id && (
              <View style={styles.form}>
                <Text style={styles.label}>
                  Resumo do atendimento
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Descreva o atendimento realizado"
                  multiline
                  value={resumo}
                  onChangeText={setResumo}
                />

                <Text style={styles.label}>
                  Prescrição e orientações
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Informe as prescrições e orientações"
                  multiline
                  value={prescricao}
                  onChangeText={setPrescricao}
                />

                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={salvarProntuario}
                  disabled={salvando}
                >
                  <Text style={styles.buttonText}>
                    {salvando ? 'Salvando...' : 'Salvar prontuário'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setConsultaSelecionada(null)}
                >
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  patient: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 8,
  },
  info: {
    fontSize: 14,
    color: '#555',
    marginBottom: 5,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  form: {
    marginTop: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    minHeight: 90,
    textAlignVertical: 'top',
    marginBottom: 15,
  },
  saveButton: {
    backgroundColor: '#16A34A',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  cancelText: {
    color: '#666',
    fontWeight: 'bold',
  },
  empty: {
    fontSize: 15,
    color: '#777',
    textAlign: 'center',
    marginTop: 25,
  },
});
