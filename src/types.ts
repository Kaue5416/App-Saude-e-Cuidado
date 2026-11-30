export type ScreenName =
  | 'Splash'
  | 'Login'
  | 'Cadastro'
  | 'Home'
  | 'MedicoHome'
  | 'Agendamento'
  | 'MeusAgendamentos'
  | 'Perfil'
  | 'Notificacoes'
  | 'MedicoConsultas'
  | 'MedicoPacientes'
  | 'MedicoProntuarios'
  | 'MedicoPerfil'
  | 'AdminHome'
  | 'AdminNotificacoes'
  | 'Avaliacao';

export type TipoProfissional = 'Médico' | 'Veterinário';

export type Role = 'PACIENTE' | 'MEDICO' | 'ADMIN';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  role: Role;
}

export interface DoctorInfo {
  id: string;
  name: string;
  clinic: string;
  price: string;
  type: TipoProfissional;
}

export interface Appointment {
  id: string;
  medicoId?: string;
  doctor: string;
  type: TipoProfissional;
  clinic: string;
  date: string; // DD/MM/AAAA
  time: string; // HH:mm
  price: string;
  status?: 'AGENDADO' | 'REAGENDADO' | 'CANCELADO' | 'CONCLUIDO';
}

export interface Avaliacao {
  id: string;
  consulta_id: string;
  usuario_id: string;
  nota: number;
  comentario: string;
  criado_em: string;
}