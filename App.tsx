import React, { useState } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Appointment, DoctorInfo, ScreenName, TipoProfissional } from './src/types';
import { BottomNavigation } from './src/component/BottomNavigation';
import { SplashScreen } from './src/screens/SplashScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { CadastroScreen } from './src/screens/CadastroScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { AgendamentoScreen } from './src/screens/AgendamentoScreen';
import { MeusAgendamentosScreen } from './src/screens/MeusAgendamentosScreen';
import { PerfilScreen } from './src/screens/PerfilScreen';
import {
  loginUsuario,
  cadastrarUsuario,
  getConsultasUsuario,
  criarConsulta,
  reagendarConsultaApi,
  cancelarConsultaApi,
} from './src/services/api';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('Splash');
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const [userId, setUserId] = useState<string>('');
  const [userName, setUserName] = useState<string>('Paciente');
  const [userEmail, setUserEmail] = useState<string>('');

  const [inputName, setInputName] = useState('');
  const [inputEmail, setInputEmail] = useState('');
  const [inputPassword, setInputPassword] = useState('');

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorInfo>({
    id: '',
    name: '',
    clinic: '',
    price: 'R$ 0,00',
    type: 'Médico',
  });
  const [selectedTime, setSelectedTime] = useState('14:30');
  const [editingId, setEditingId] = useState<string | null>(null);

  const formatarConsultasApi = (rows: any[]): Appointment[] => {
    return rows.map((row) => {
      const dt = new Date(row.data_hora);
      const dia = String(dt.getDate()).padStart(2, '0');
      const mes = String(dt.getMonth() + 1).padStart(2, '0');
      const ano = dt.getFullYear();
      const hora = String(dt.getHours()).padStart(2, '0');
      const min = String(dt.getMinutes()).padStart(2, '0');

      const tipo: TipoProfissional =
        row.especialidade && String(row.especialidade).toLowerCase().includes('veterin')
          ? 'Veterinário'
          : 'Médico';

      return {
        id: row.id,
        medicoId: row.medico_id,
        doctor: row.medico_nome || 'Profissional',
        type: tipo,
        clinic: row.especialidade || 'Clínica',
        date: `${dia}/${mes}/${ano}`,
        time: `${hora}:${min}`,
        price: `R$ ${Number(row.valor_consulta || 0).toFixed(2).replace('.', ',')}`,
        status: row.status,
      };
    });
  };

  const carregarConsultas = async (idUsuario: string) => {
    if (!idUsuario) return;
    const dados = await getConsultasUsuario(idUsuario);
    setAppointments(formatarConsultasApi(dados));
  };

  const handleLogin = async () => {
    if (!inputEmail.trim() || !inputPassword.trim()) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }
    try {
      const usuario = await loginUsuario(inputEmail.trim(), inputPassword);
      setUserId(usuario.id);
      setUserName(usuario.nome);
      setUserEmail(usuario.email);
      setInputPassword('');
      await carregarConsultas(usuario.id);
      setCurrentScreen('Home');
    } catch (error: any) {
      Alert.alert('Erro no login', error.message || 'Credenciais inválidas.');
    }
  };

  const handleRegister = async () => {
    if (!inputName.trim() || !inputEmail.trim() || !inputPassword.trim()) {
      Alert.alert('Atenção', 'Preencha nome, e-mail e senha.');
      return;
    }
    try {
      const usuario = await cadastrarUsuario(inputName.trim(), inputEmail.trim(), inputPassword);
      setUserId(usuario.id);
      setUserName(usuario.nome);
      setUserEmail(usuario.email);
      setInputPassword('');
      await carregarConsultas(usuario.id);
      Alert.alert('Sucesso', 'Conta criada com sucesso!');
      setCurrentScreen('Home');
    } catch (error: any) {
      Alert.alert('Erro no cadastro', error.message || 'Não foi possível cadastrar.');
    }
  };

  const handleConfirmBooking = async () => {
    if (!selectedTime) {
      Alert.alert('Atenção', 'Selecione um horário antes de confirmar.');
      return;
    }
    if (!userId) {
      Alert.alert('Atenção', 'Faça login para agendar uma consulta.');
      setCurrentScreen('Login');
      return;
    }

    try {
      if (editingId) {
        const atual = appointments.find((a) => a.id === editingId);
        const [dia, mes, ano] = (atual?.date || '28/10/2026').split('/');
        const novaDataHora = `${ano}-${mes}-${dia}T${selectedTime}:00`;

        await reagendarConsultaApi(editingId, novaDataHora);
        setEditingId(null);
        await carregarConsultas(userId);
        Alert.alert('Sucesso', 'Horário atualizado com sucesso!');
        setCurrentScreen('MeusAgendamentos');
      } else {
        if (!selectedDoctor.id) {
          Alert.alert('Atenção', 'Selecione um médico válido na tela inicial.');
          return;
        }
        const dataHoraIso = `2026-11-26T${selectedTime}:00`;
        await criarConsulta({
          usuario_id: userId,
          medico_id: selectedDoctor.id,
          data_hora: dataHoraIso,
          observacoes: 'Agendamento feito via App React Native',
        });
        await carregarConsultas(userId);
        Alert.alert('Sucesso', 'Consulta agendada com sucesso!');
        setCurrentScreen('MeusAgendamentos');
      }
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Não foi possível concluir o agendamento no servidor.');
    }
  };

  const handleStartReschedule = (item: Appointment) => {
    setEditingId(item.id);
    setSelectedDoctor({
      id: item.medicoId || '',
      name: item.doctor,
      clinic: item.clinic,
      price: item.price,
      type: item.type,
    });
    setSelectedTime(item.time);
    setCurrentScreen('Agendamento');
  };

  const handleDeleteAppointment = async (id: string) => {
    try {
      await cancelarConsultaApi(id);
      if (userId) {
        await carregarConsultas(userId);
      }
      Alert.alert('Consulta Cancelada', 'A consulta foi movida para o histórico.');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Não foi possível cancelar a consulta.');
    }
  };

  const showBottomNav = ['Home', 'Agendamento', 'MeusAgendamentos', 'Perfil'].includes(currentScreen);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.mainWrapper}>
          {currentScreen === 'Splash' && <SplashScreen setCurrentScreen={setCurrentScreen} />}

          {currentScreen === 'Login' && (
            <LoginScreen
              inputEmail={inputEmail}
              setInputEmail={setInputEmail}
              inputPassword={inputPassword}
              setInputPassword={setInputPassword}
              handleLogin={handleLogin}
              setCurrentScreen={setCurrentScreen}
            />
          )}

          {currentScreen === 'Cadastro' && (
            <CadastroScreen
              inputName={inputName}
              setInputName={setInputName}
              inputEmail={inputEmail}
              setInputEmail={setInputEmail}
              inputPassword={inputPassword}
              setInputPassword={setInputPassword}
              handleRegister={handleRegister}
              setCurrentScreen={setCurrentScreen}
            />
          )}

          {currentScreen === 'Home' && (
            <HomeScreen
              userName={userName}
              setSelectedDoctor={setSelectedDoctor}
              setEditingId={setEditingId}
              setCurrentScreen={setCurrentScreen}
            />
          )}

          {currentScreen === 'Agendamento' && (
            <AgendamentoScreen
              editingId={editingId}
              selectedDoctor={selectedDoctor}
              selectedTime={selectedTime}
              setSelectedTime={setSelectedTime}
              handleConfirmBooking={handleConfirmBooking}
              setCurrentScreen={setCurrentScreen}
            />
          )}

          {currentScreen === 'MeusAgendamentos' && (
            <MeusAgendamentosScreen
              appointments={appointments}
              handleStartReschedule={handleStartReschedule}
              handleDeleteAppointment={handleDeleteAppointment}
              setCurrentScreen={setCurrentScreen}
            />
          )}

          {currentScreen === 'Perfil' && (
            <PerfilScreen
              userName={userName}
              userEmail={userEmail}
              setCurrentScreen={setCurrentScreen}
              profileImage={profileImage}
              setProfileImage={setProfileImage}
            />
          )}
        </View>

        {showBottomNav && (
          <BottomNavigation
            currentScreen={currentScreen}
            setCurrentScreen={setCurrentScreen}
            appointmentsCount={appointments.length}
            setEditingId={setEditingId}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  mainWrapper: { flex: 1 },
});