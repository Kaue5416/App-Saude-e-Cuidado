import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';

interface Props {
  consultas: any[];
}

export const MedicoPacientesScreen: React.FC<Props> = ({
  consultas,
}) => {
  const pacientes = Array.from(
    new Map(
      consultas.map((consulta) => [
        consulta.usuario_id,
        consulta,
      ])
    ).values()
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Meus pacientes</Text>

      <Text style={styles.subtitle}>
        Pacientes que possuem consultas com você.
      </Text>

      <FlatList
        data={pacientes}
        keyExtractor={(item) => item.usuario_id}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Nenhum paciente encontrado.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>
              {item.paciente_nome}
            </Text>

            <Text style={styles.info}>
              E-mail: {item.paciente_email || 'Não informado'}
            </Text>

            <Text style={styles.info}>
              Telefone: {item.paciente_telefone || 'Não informado'}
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
  name: {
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
});