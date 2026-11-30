import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';

import {
  Notificacao,
  buscarNotificacoes,
  marcarNotificacaoComoLida,
} from '../services/notifications';

interface Props {
  userId: string;
}

export const NotificacoesScreen: React.FC<Props> = ({ userId }) => {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Busca as notificações do paciente
  const carregarNotificacoes = async () => {
    try {
      setCarregando(true);

      const dados = await buscarNotificacoes(userId);

      setNotificacoes(dados);
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível carregar as notificações.'
      );
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarNotificacoes();
  }, [userId]);

  // Marca uma notificação como lida
  const handleMarcarComoLida = async (id: string) => {
    try {
      const atualizada = await marcarNotificacaoComoLida(id, userId);

      setNotificacoes((lista) =>
        lista.map((item) =>
          item.id === id ? atualizada : item
        )
      );
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível atualizar a notificação.'
      );
    }
  };

  const formatarData = (data: string) => {
    return new Date(data).toLocaleString('pt-BR');
  };

  if (carregando) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00897B" />
        <Text style={styles.infoText}>Carregando notificações...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Minhas Notificações</Text>

      {notificacoes.length === 0 ? (
        <Text style={styles.infoText}>
          Você ainda não possui notificações.
        </Text>
      ) : (
        notificacoes.map((item) => (
          <View
            key={item.id}
            style={[
              styles.card,
              !item.lida && styles.cardNaoLida,
            ]}
          >
            <Text style={styles.cardTitle}>{item.titulo}</Text>

            <Text style={styles.message}>
              {item.mensagem}
            </Text>

            <Text style={styles.date}>
              {formatarData(item.criado_em)}
            </Text>

            <Text style={styles.status}>
              {item.lida ? 'Lida' : 'Não lida'}
            </Text>

            {!item.lida && (
              <TouchableOpacity
                style={styles.button}
                onPress={() => handleMarcarComoLida(item.id)}
              >
                <Text style={styles.buttonText}>
                  Marcar como lida
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 20,
  },
  infoText: {
    color: '#757575',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cardNaoLida: {
    borderColor: '#00897B',
    borderLeftWidth: 5,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#004D40',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: '#424242',
    marginBottom: 10,
  },
  date: {
    fontSize: 12,
    color: '#757575',
  },
  status: {
    fontSize: 13,
    color: '#00897B',
    fontWeight: 'bold',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#00897B',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
