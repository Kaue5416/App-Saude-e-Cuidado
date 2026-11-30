import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';

interface Props {
  consultas: any[];
  onConcluir: (consultaId: string) => Promise<void>;
}

export const MedicoConsultasScreen: React.FC<Props> = ({
  consultas,
  onConcluir,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Minhas consultas</Text>

      <Text style={styles.subtitle}>
        Confira os agendamentos dos seus pacientes.
      </Text>

      <FlatList
        data={consultas}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Nenhuma consulta encontrada.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.patient}>
              Paciente: {item.paciente_nome}
            </Text>

            <Text style={styles.info}>
              E-mail: {item.paciente_email || 'Não informado'}
            </Text>

            <Text style={styles.info}>
              Telefone: {item.paciente_telefone || 'Não informado'}
            </Text>

            <Text style={styles.info}>
              Data: {new Date(item.data_hora).toLocaleDateString('pt-BR')}
            </Text>

            <Text style={styles.info}>
              Horário: {new Date(item.data_hora).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>

            <Text style={styles.info}>
              Status: {item.status}
            </Text>

            {item.status !== 'CONCLUIDO' && item.status !== 'CANCELADO' && (
            <TouchableOpacity
                style={styles.button}
                onPress={() => {
                Alert.alert(
                    'Concluir consulta',
                    'Deseja realmente concluir esta consulta?',
                    [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                        text: 'Concluir',
                        onPress: () => onConcluir(item.id),
                    },
                    ]
                );
                }}
            >
                <Text style={styles.buttonText}>Concluir consulta</Text>
            </TouchableOpacity>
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
  empty: {
    fontSize: 15,
    color: '#777',
    textAlign: 'center',
    marginTop: 25,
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
    fontSize: 15,
    fontWeight: 'bold',
  },
});