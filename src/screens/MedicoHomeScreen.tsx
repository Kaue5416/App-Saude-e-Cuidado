import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
} from 'react-native';

interface Props {
  userName: string;
  consultas: any[];
}

export const MedicoHomeScreen: React.FC<Props> = ({
  userName,
  consultas,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Painel do Médico</Text>

      <Text style={styles.subtitle}>
        Bem-vindo(a), Dr(a). {userName}!
      </Text>

      <Text style={styles.sectionTitle}>
        Minhas consultas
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
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    color: '#333',
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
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
    marginBottom: 8,
    color: '#2563EB',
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
    marginTop: 20,
  },
});