import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

interface Props {
  userName: string;
  onSair: () => void;
  onNotificacoes: () => void;
}

export const AdminHomeScreen: React.FC<Props> = ({
  userName,
  onSair,
  onNotificacoes
}) => {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Painel Administrativo</Text>

      <Text style={styles.welcome}>
        Bem-vindo(a), {userName}!
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Área do Administrador</Text>

        <Text style={styles.description}>
          Aqui você poderá acompanhar e gerenciar as informações
          do sistema Saúde & Consulta.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Funcionalidades</Text>

        <Text style={styles.item}>
          • Gerenciamento de notificações
        </Text>

        <Text style={styles.item}>
          • Acompanhamento de prontuários
        </Text>

        <Text style={styles.item}>
          • Administração do sistema
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={onSair}
      >
        <Text style={styles.buttonText}>Sair da Conta</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={onNotificacoes}
        >
        <Text style={styles.buttonText}>
            Gerenciar Notificações
        </Text>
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
    fontSize: 25,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 15,
  },
  welcome: {
    fontSize: 17,
    color: '#00897B',
    textAlign: 'center',
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#666666',
    lineHeight: 22,
  },
  item: {
    fontSize: 15,
    color: '#555555',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#D32F2F',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});