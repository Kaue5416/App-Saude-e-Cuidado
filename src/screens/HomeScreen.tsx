import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { DoctorInfo, ScreenName, TipoProfissional } from '../types';
import { getMedicos } from '../services/api';

interface Props {
  userName: string;
  setSelectedDoctor: (doctor: DoctorInfo) => void;
  setEditingId: (id: string | null) => void;
  setCurrentScreen: (screen: ScreenName) => void;
}

export const HomeScreen: React.FC<Props> = ({
  userName,
  setSelectedDoctor,
  setEditingId,
  setCurrentScreen,
}) => {
  const [medicos, setMedicos] = useState<any[]>([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);

  const carregarDados = async (especialidadeFiltro?: string) => {
    setLoading(true);
    const dados = await getMedicos(especialidadeFiltro);
    setMedicos(dados);
    setLoading(false);
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const handlePesquisa = (texto: string) => {
    setBusca(texto);
    carregarDados(texto);
  };

  const resolverTipo = (especialidade?: string): TipoProfissional => {
    if (especialidade && especialidade.toLowerCase().includes('veterin')) {
      return 'Veterinário';
    }
    return 'Médico';
  };

  return (
    <ScrollView style={styles.scrollContent}>
      <Text style={styles.welcomeText}>
        Olá, <Text style={styles.boldLink}>{userName}</Text>
      </Text>
      <Text style={styles.pageTitle}>Agende suas consultas</Text>

      {/* UC07 - Campo de busca por especialidade */}
      <TextInput
        style={styles.searchInput}
        placeholder="Digite a especialidade (ex: Cardiologia)..."
        value={busca}
        onChangeText={handlePesquisa}
      />

      <Text style={styles.sectionHeader}>Médicos e Clínicas Disponíveis</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#00897B" style={{ marginTop: 20 }} />
      ) : medicos.length === 0 ? (
        <Text style={styles.emptyText}>Nenhum profissional encontrado.</Text>
      ) : (
        medicos.map((item) => {
          const tipo = resolverTipo(item.especialidade);
          const precoFormatado = `R$ ${Number(item.valor_consulta || 0).toFixed(2).replace('.', ',')}`;

          return (
            <View style={styles.card} key={item.id}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.nome}</Text>
                <Text style={tipo === 'Veterinário' ? styles.badgeVet : styles.badgeMedical}>
                  {item.especialidade}
                </Text>
              </View>

              <Text style={styles.cardDetail}>
                {item.crm} • {precoFormatado}
              </Text>

              <TouchableOpacity
                style={styles.cardButton}
                onPress={() => {
                  setSelectedDoctor({
                    id: item.id,
                    name: item.nome,
                    clinic: item.especialidade,
                    price: precoFormatado,
                    type: tipo,
                  });
                  setEditingId(null);
                  setCurrentScreen('Agendamento');
                }}
              >
                <Text style={styles.cardButtonText}>Agendar Consulta</Text>
              </TouchableOpacity>
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: { flex: 1, padding: 20 },
  welcomeText: { fontSize: 14, color: '#666666' },
  boldLink: { color: '#00897B', fontWeight: 'bold' },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: '#212121', marginBottom: 15 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginTop: 8,
  },
  sectionHeader: { fontSize: 16, fontWeight: 'bold', color: '#424242', marginVertical: 15 },
  emptyText: { color: '#757575', fontSize: 14, textAlign: 'center', marginTop: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#212121' },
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
  cardDetail: { color: '#666666', fontSize: 14, marginTop: 4 },
  cardButton: {
    backgroundColor: '#00897B',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    alignItems: 'center',
  },
  cardButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
});