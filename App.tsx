import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import {
  Appointment,
  DoctorInfo,
  ScreenName,
  TipoProfissional,
} from './src/types';

import { BottomNavigation } from './src/component/BottomNavigation';
import { SplashScreen } from './src/screens/SplashScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { CadastroScreen } from './src/screens/CadastroScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { AgendamentoScreen } from './src/screens/AgendamentoScreen';
import { MeusAgendamentosScreen } from './src/screens/MeusAgendamentosScreen';
import { PerfilScreen } from './src/screens/PerfilScreen';
import { NotificacoesScreen } from './src/screens/NotificacoesScreen';
import { AvaliacaoScreen } from './src/screens/AvaliacaoScreen';

import { salvarToken, obterToken, removerToken } from './src/services/authStorage';

import { MedicoHomeScreen } from './src/screens/MedicoHomeScreen';
import { MedicoNavigation } from './src/component/MedicoNavigation';
import { MedicoConsultasScreen } from './src/screens/MedicoConsultasScreen';
import { MedicoPacientesScreen } from './src/screens/MedicoPacientesScreen';
import { MedicoProntuariosScreen } from './src/screens/MedicoProntuariosScreen';
import { MedicoPerfilScreen } from './src/screens/MedicoPerfilScreen';

import {
  loginUsuario,
  cadastrarUsuario,
  getConsultasUsuario,
  getConsultasMedico,
  getPerfilUsuario,
  concluirConsulta,
  criarConsulta,
  reagendarConsultaApi,
  cancelarConsultaApi,
  getHistoricoConsulta,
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
  const [consultasMedico, setConsultasMedico] = useState<any[]>([]);

  const [selectedDoctor, setSelectedDoctor] = useState<DoctorInfo>({
    id: '',
    name: '',
    clinic: '',
    price: 'R$ 0,00',
    type: 'Médico',
  });

  const [selectedTime, setSelectedTime] = useState('14:30');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  // Converte as consultas recebidas da API para o formato utilizado pelo aplicativo.
  const formatarConsultasApi = (rows: any[]): Appointment[] => {
    return rows.map((row) => {
      const dt = new Date(row.data_hora);

      const dia = String(dt.getDate()).padStart(2, '0');
      const mes = String(dt.getMonth() + 1).padStart(2, '0');
      const ano = dt.getFullYear();

      const hora = String(dt.getHours()).padStart(2, '0');
      const min = String(dt.getMinutes()).padStart(2, '0');

      const tipo: TipoProfissional =
        row.tipo === 'Veterinário' ? 'Veterinário' : 'Médico';

      return {
        id: row.id,
        medicoId: row.medico_id,
        doctor: row.medico_nome || 'Profissional',
        type: tipo,
        clinic: row.clinica || 'Clínica',
        date: `${dia}/${mes}/${ano}`,
        time: `${hora}:${min}`,
        price: `R$ ${Number(row.valor_consulta || 0)
          .toFixed(2)
          .replace('.', ',')}`,
        status: row.status,
      };
    });
  };

  // Busca as consultas de um paciente.
  const carregarConsultas = async (idUsuario: string) => {
    if (!idUsuario) return;

    const dados = await getConsultasUsuario(idUsuario);
    setAppointments(formatarConsultasApi(dados));
  };

  // Busca as consultas do médico autenticado.
  const carregarConsultasMedico = async () => {
    try {
      const dados = await getConsultasMedico();
      setConsultasMedico(dados);
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível carregar as consultas do médico.'
      );
    }
  };

  // Conclui uma consulta.
  const handleConcluirConsulta = async (consultaId: string) => {
    try {
      await concluirConsulta(consultaId);

      Alert.alert('Sucesso', 'Consulta concluída com sucesso.');

      await carregarConsultasMedico();
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível concluir a consulta.'
      );
    }
  };

  // Realiza o login.
  const handleLogin = async () => {
    if (!inputEmail.trim() || !inputPassword.trim()) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }

    try {
      const resposta = await loginUsuario(
        inputEmail.trim(),
        inputPassword
      );

      if (resposta.token) {
        await salvarToken(resposta.token);
      }

      const usuario = resposta.usuario ?? resposta;

      setUserId(usuario.id);
      setUserName(usuario.nome);
      setUserEmail(usuario.email);
      setInputPassword('');

      if (usuario.role === 'MEDICO') {
        await carregarConsultasMedico();
        setCurrentScreen('MedicoHome');

      } else if (usuario.role === 'ADMIN') {
        setCurrentScreen('AdminHome');

      } else {
        await carregarConsultas(usuario.id);
        setCurrentScreen('Home');
      }
    } catch (error: any) {
      Alert.alert(
        'Erro no login',
        error.message || 'Não foi possível entrar na conta.'
      );
    }
  };

  // Realiza o cadastro de um novo paciente.
  const handleRegister = async () => {
    if (
      !inputName.trim() ||
      !inputEmail.trim() ||
      !inputPassword.trim()
    ) {
      Alert.alert('Atenção', 'Preencha nome, e-mail e senha.');
      return;
    }

    try {
      const resposta = await cadastrarUsuario(
        inputName.trim(),
        inputEmail.trim(),
        inputPassword
      );

      if (resposta.token) {
        await salvarToken(resposta.token);
      }

      const usuario = resposta.usuario ?? resposta;

      setUserId(usuario.id);
      setUserName(usuario.nome);
      setUserEmail(usuario.email);
      setInputPassword('');

      await carregarConsultas(usuario.id);

      Alert.alert('Sucesso', 'Conta criada com sucesso!');
      setCurrentScreen('Home');
    } catch (error: any) {
      Alert.alert(
        'Erro no cadastro',
        error.message || 'Não foi possível cadastrar.'
      );
    }
  };

  // Confirma um novo agendamento ou um reagendamento.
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
      const ano = selectedDate.getFullYear();
      const mes = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const dia = String(selectedDate.getDate()).padStart(2, '0');

      const dataHoraIso = `${ano}-${mes}-${dia}T${selectedTime}:00`;

      if (editingId) {
        await reagendarConsultaApi(editingId, dataHoraIso);

        setEditingId(null);
        await carregarConsultas(userId);

        Alert.alert('Sucesso', 'Horário atualizado com sucesso!');
        setCurrentScreen('MeusAgendamentos');
      } else {
        if (!selectedDoctor.id) {
          Alert.alert(
            'Atenção',
            'Selecione um médico válido na tela inicial.'
          );
          return;
        }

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
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível concluir o agendamento no servidor.'
      );
    }
  };

// Consulta o histórico de reagendamentos.
const handleViewHistory = async (consultaId: string) => {
  try {
    const historico = await getHistoricoConsulta(consultaId);

    if (historico.length === 0) {
      Alert.alert('Histórico', 'Não existem alterações registradas.');
      return;
    }

    const mensagem = historico.map((item: any) => {
      const anterior = new Date(item.data_hora_anterior).toLocaleString('pt-BR');
      const nova = new Date(item.data_hora_nova).toLocaleString('pt-BR');

      return `Data anterior: ${anterior}\nNova data: ${nova}\nTipo: ${item.tipo_alteracao}`;
    }).join('\n\n');

    Alert.alert('Histórico da consulta', mensagem);

  } catch (error: any) {
    Alert.alert(
      'Erro',
      error.message || 'Não foi possível consultar o histórico.'
    );
  }
};
  // Inicia o processo de avaliação de uma consulta.
  const handleStartEvaluation = (item: Appointment) => {
    if (item.status !== 'CONCLUIDO') {
      Alert.alert(
        'Atenção',
        'Somente consultas concluídas podem ser avaliadas.'
      );
      return;
    }

    setSelectedAppointment(item);
    setCurrentScreen('Avaliacao');
  };

  // Inicia o processo de reagendamento.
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

  // Cancela uma consulta.
  const handleDeleteAppointment = async (id: string) => {
    try {
      await cancelarConsultaApi(id);

      if (userId) {
        await carregarConsultas(userId);
      }

      Alert.alert(
        'Consulta Cancelada',
        'A consulta foi movida para o histórico.'
      );
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível cancelar a consulta.'
      );
    }
  };

  // Encerra a sessão e limpa os dados mantidos no aplicativo.
  const handleLogout = async () => {
    try {
      await removerToken();

      setUserId('');
      setUserName('Paciente');
      setUserEmail('');

      setInputName('');
      setInputEmail('');
      setInputPassword('');

      setProfileImage(null);
      setAppointments([]);
      setConsultasMedico([]);

      setSelectedDoctor({
        id: '',
        name: '',
        clinic: '',
        price: 'R$ 0,00',
        type: 'Médico',
      });

      setSelectedTime('14:30');
      setSelectedDate(new Date());
      setEditingId(null);
      setSelectedAppointment(null);

      setCurrentScreen('Login');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível sair da conta.');
    }
  };

  // Restaura automaticamente a sessão quando o aplicativo é aberto.
  useEffect(() => {
    let ativo = true;

    const restaurarSessao = async () => {
      try {
        const token = await obterToken();

        // Se não existir token, direciona para o login.
        if (!token) {
          if (ativo) {
            setCurrentScreen('Login');
          }
          return;
        }

        // Consulta o backend para validar o token e recuperar o usuário.
        const usuario = await getPerfilUsuario();

        if (!ativo) return;

        setUserId(usuario.id);
        setUserName(usuario.nome);
        setUserEmail(usuario.email);

        // Direciona conforme o perfil do usuário.
        if (usuario.role === 'MEDICO') {
            setCurrentScreen('MedicoHome');
          } else if (usuario.role === 'ADMIN') {
            setCurrentScreen('AdminHome');
          } else {
            setCurrentScreen('Home');
          }
      } catch (error) {
        console.error('Erro ao restaurar sessão:', error);

        if (ativo) {
          Alert.alert(
            'Sessão',
            'Não foi possível recuperar sua sessão. Faça login novamente.'
          );

          setCurrentScreen('Login');
        }
      }
    };

    restaurarSessao();

    return () => {
      ativo = false;
    };
  }, []);

  const showBottomNav = [
    'Home',
    'Agendamento',
    'MeusAgendamentos',
    'Perfil',
    'Notificacoes',
  ].includes(currentScreen);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.mainWrapper}>
          {currentScreen === 'Splash' && (
            <SplashScreen setCurrentScreen={setCurrentScreen} />
          )}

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

          {currentScreen === 'MedicoHome' && (
            <MedicoHomeScreen
              userName={userName}
              consultas={consultasMedico}
            />
          )}

          {currentScreen === 'MedicoPerfil' && (
            <MedicoPerfilScreen onSair={handleLogout} />
          )}

          {currentScreen === 'MedicoConsultas' && (
            <MedicoConsultasScreen
              consultas={consultasMedico}
              onConcluir={handleConcluirConsulta}
            />
          )}

          {currentScreen === 'MedicoPacientes' && (
            <MedicoPacientesScreen
              consultas={consultasMedico}
            />
          )}

          {currentScreen === 'MedicoProntuarios' && (
            <MedicoProntuariosScreen
              consultas={consultasMedico}
            />
          )}

          {currentScreen === 'Agendamento' && (
            <AgendamentoScreen
              editingId={editingId}
              selectedDoctor={selectedDoctor}
              selectedTime={selectedTime}
              setSelectedTime={setSelectedTime}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              handleConfirmBooking={handleConfirmBooking}
              setCurrentScreen={setCurrentScreen}
            />
          )}

          {currentScreen === 'MeusAgendamentos' && (
            <MeusAgendamentosScreen
              appointments={appointments}
              handleStartReschedule={handleStartReschedule}
              handleDeleteAppointment={handleDeleteAppointment}
              handleStartEvaluation={handleStartEvaluation}
              setCurrentScreen={setCurrentScreen}
              handleViewHistory={handleViewHistory}
            />
          )}

          {currentScreen === 'Perfil' && (
            <PerfilScreen
              userName={userName}
              userEmail={userEmail}
              setCurrentScreen={setCurrentScreen}
              profileImage={profileImage}
              setProfileImage={setProfileImage}
              handleLogout={handleLogout}
            />
          )}

          {currentScreen === 'Notificacoes' && (
            <NotificacoesScreen userId={userId} />
          )}

          {currentScreen === 'Avaliacao' && selectedAppointment && (
            <AvaliacaoScreen
              consultaId={selectedAppointment.id}
              usuarioId={userId}
              medicoNome={selectedAppointment.doctor}
              voltar={() => setCurrentScreen('MeusAgendamentos')}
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

        {[
          'MedicoHome',
          'MedicoConsultas',
          'MedicoPacientes',
          'MedicoProntuarios',
          'MedicoPerfil',
        ].includes(currentScreen) && (
          <MedicoNavigation
            currentScreen={currentScreen}
            onNavigate={setCurrentScreen}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  mainWrapper: {
    flex: 1,
  },
});
