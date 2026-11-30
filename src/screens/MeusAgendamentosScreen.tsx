import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { Appointment, ScreenName } from '../types';

interface Props {
  appointments: Appointment[];
  handleStartReschedule: (item: Appointment) => void;
  handleDeleteAppointment: (id: string) => void;
  handleStartEvaluation: (item: Appointment) => void;
  setCurrentScreen: (screen: ScreenName) => void;
  handleViewHistory: (consultaId: string) => void;
}

export const MeusAgendamentosScreen: React.FC<Props> = ({
  appointments,
  handleStartReschedule,
  handleDeleteAppointment,
  handleStartEvaluation,
  setCurrentScreen,
  handleViewHistory,
}) => {
  const [activeTab, setActiveTab] = useState<'ativas' | 'historico'>('ativas');

  const converterData = (dataTexto: string) => {
    const partes = dataTexto.split('/');
    if (partes.length === 3) {
      return new Date(parseInt(partes[2], 10), parseInt(partes[1], 10) - 1, parseInt(partes[0], 10));
    }
    return new Date();
  };

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const ativas = appointments.filter(
    (item) => item.status !== 'CANCELADO' && converterData(item.date) >= hoje
  );

  const historico = appointments.filter(
    (item) => item.status === 'CANCELADO' || converterData(item.date) < hoje
  );

  const listaAtual = activeTab === 'ativas' ? ativas : historico;

  return (
    <ScrollView style={styles.scrollContent}>
      <Text style={styles.pageTitle}>Minhas Consultas</Text>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'ativas' && styles.activeTabButton]}
          onPress={() => setActiveTab('ativas')}
        >
          <Text style={[styles.tabText, activeTab === 'ativas' && styles.activeTabText]}>
            Ativas ({ativas.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'historico' && styles.activeTabButton]}
          onPress={() => setActiveTab('historico')}
        >
          <Text style={[styles.tabText, activeTab === 'historico' && styles.activeTabText]}>
            Histórico ({historico.length})
          </Text>
        </TouchableOpacity>
      </View>

      {listaAtual.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            {activeTab === 'ativas'
              ? 'Você não tem nenhuma consulta ativa agendada.'
              : 'Nenhum histórico de consultas passadas encontrado.'}
          </Text>
          {activeTab === 'ativas' && (
            <TouchableOpacity style={styles.cardButton} onPress={() => setCurrentScreen('Home')}>
              <Text style={styles.cardButtonText}>Buscar Médicos</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        listaAtual.map((item) => {
          const isCancelado = item.status === 'CANCELADO';
          const isConcluido = item.status === 'CONCLUIDO';

          return (
            <View key={item.id} style={styles.appointmentCard}>
              <View style={styles.cardHeader}>
                <Text
                  style={
                    activeTab === 'ativas'
                      ? styles.statusGreen
                      : isCancelado
                      ? styles.statusRed
                      : styles.statusGray
                  }
                >
                  {activeTab === 'ativas'
                    ? item.status === 'REAGENDADO'
                      ? '• Reagendado'
                      : '• Confirmado'
                    : isCancelado
                      ? '✕ Cancelado'
                      : isConcluido
                      ? '✓ Concluído'
                      : '• Consulta anterior'}
                </Text>

                <Text style={item.type === 'Veterinário' ? styles.badgeVet : styles.badgeMedical}>
                  {item.type}
                </Text>
              </View>

              <Text style={styles.cardTitle}>{item.doctor}</Text>
              <Text style={styles.cardDetail}>{item.clinic}</Text>
              <Text style={styles.cardDetail}>
                {item.date} às <Text style={styles.boldText}>{item.time}</Text>
              </Text>
              <Text style={styles.cardPrice}>Valor: {item.price}</Text>

              {item.status === 'CONCLUIDO' && (
                <TouchableOpacity
                  style={styles.evaluateButton}
                  onPress={() => handleStartEvaluation(item)}
                >
                  <Text style={styles.evaluateButtonText}>
                    Avaliar profissional
                  </Text>
                </TouchableOpacity>
              )}

              {activeTab === 'ativas' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.actionBtnOutline}
                    onPress={() => handleStartReschedule(item)}
                  >
                    <Text style={styles.actionTextOutline}>Reagendar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionBtnDanger}
                    onPress={() => handleDeleteAppointment(item.id)}
                  >
                    <Text style={styles.actionTextDanger}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: { flex: 1, padding: 20 },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: '#212121', marginBottom: 15 },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    padding: 4,
  },
  tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 6 },
  activeTabButton: { backgroundColor: '#00897B' },
  tabText: { fontWeight: '600', color: '#555555', fontSize: 13 },
  activeTabText: { color: '#FFFFFF' },
  emptyBox: { alignItems: 'center', padding: 30 },
  emptyText: { color: '#888888', fontSize: 16, marginBottom: 15, textAlign: 'center' },
  cardButton: {
    backgroundColor: '#00897B',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    alignItems: 'center',
  },
  cardButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
  appointmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 15,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusGreen: { fontSize: 12, fontWeight: 'bold', color: '#2E7D32' },
  statusGray: { fontSize: 12, fontWeight: 'bold', color: '#757575' },
  statusRed: { fontSize: 12, fontWeight: 'bold', color: '#D32F2F' },
  badgeMedical: {
    backgroundColor: '#E0F2F1',
    color: '#00796B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 'bold',
  },
  badgeVet: {
    backgroundColor: '#FFF3E0',
    color: '#E65100',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#212121', marginTop: 8 },
  cardDetail: { color: '#666666', fontSize: 14, marginTop: 4 },
  boldText: { fontWeight: 'bold', color: '#00897B' },
  cardPrice: { color: '#00897B', fontWeight: 'bold', marginTop: 6 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  actionBtnOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#00897B',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 6,
  },
  actionTextOutline: { color: '#00897B', fontWeight: 'bold', fontSize: 13 },
  actionBtnDanger: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D32F2F',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 6,
  },
  actionTextDanger: { color: '#D32F2F', fontWeight: 'bold', fontSize: 13 },

    evaluateButton: {
    backgroundColor: '#00897B',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },

  evaluateButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  completeButton: {
    backgroundColor: '#2E7D32',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },

  completeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

});