import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { DoctorInfo, ScreenName } from '../types';

interface Props {
  editingId: string | null;
  selectedDoctor: DoctorInfo;
  selectedTime: string;
  setSelectedTime: (time: string) => void;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  handleConfirmBooking: () => void;
  setCurrentScreen: (screen: ScreenName) => void;
}

const HORARIOS_DISPONIVEIS = [
  '13:30',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
];

export const AgendamentoScreen: React.FC<Props> = ({
  editingId,
  selectedDoctor,
  selectedTime,
  setSelectedTime,
  selectedDate,
  setSelectedDate,
  handleConfirmBooking,
  setCurrentScreen,
}) => {
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  const dataFormatada = selectedDate.toLocaleDateString('pt-BR');

  return (
    <ScrollView style={styles.scrollContent}>
      <TouchableOpacity onPress={() => setCurrentScreen('Home')}>
        <Text style={styles.backButton}>← Voltar para buscas</Text>
      </TouchableOpacity>

      <Text style={styles.pageTitle}>
        {editingId ? 'Reagendar Horário' : 'Novo Agendamento'}
      </Text>

      <View style={styles.summaryBox}>
        <Text style={styles.summaryTitle}>{selectedDoctor.name}</Text>
        <Text style={styles.cardDetail}>{selectedDoctor.clinic}</Text>
        <Text style={styles.summaryPrice}>{selectedDoctor.price}</Text>
      </View>

      <Text style={styles.sectionHeader}>Selecione uma data:</Text>

      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setMostrarCalendario(true)}
      >
        <Text style={styles.dateButtonText}>
          {dataFormatada}  📅
        </Text>
      </TouchableOpacity>

      {mostrarCalendario && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onValueChange={(event, date) => {
            if (date) {
              setSelectedDate(date);
            }

            setMostrarCalendario(false);
          }}
          onDismiss={() => setMostrarCalendario(false)}
        />
      )}

      <Text style={styles.sectionHeader}>Selecione um horário:</Text>

      <View style={styles.timeGrid}>
        {HORARIOS_DISPONIVEIS.map((time) => {
          const selecionado = selectedTime === time;

          return (
            <TouchableOpacity
              key={time}
              style={[
                styles.timeSlot,
                selecionado && styles.timeSlotSelected,
              ]}
              onPress={() => setSelectedTime(time)}
            >
              <Text
                style={[
                  styles.timeText,
                  selecionado && styles.timeTextSelected,
                ]}
              >
                {time}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={handleConfirmBooking}
      >
        <Text style={styles.buttonText}>
          {editingId ? 'Salvar Novo Horário' : 'Confirmar Agendamento'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flex: 1,
    padding: 20,
  },
  backButton: {
    color: '#00897B',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 15,
  },
  summaryBox: {
    backgroundColor: '#E0F2F1',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#004D40',
  },
  cardDetail: {
    color: '#636363',
    fontSize: 14,
    marginTop: 4,
  },
  summaryPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00796B',
    marginTop: 4,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#424242',
    marginVertical: 15,
  },
  dateButton: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#00897B',
    alignItems: 'center',
  },
  dateButtonText: {
    color: '#00796B',
    fontSize: 16,
    fontWeight: 'bold',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeSlot: {
    width: '30%',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    alignItems: 'center',
    marginBottom: 10,
  },
  timeSlotSelected: {
    backgroundColor: '#00897B',
    borderColor: '#00897B',
  },
  timeText: {
    color: '#333333',
    fontWeight: '500',
  },
  timeTextSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  primaryButton: {
    backgroundColor: '#00897B',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});