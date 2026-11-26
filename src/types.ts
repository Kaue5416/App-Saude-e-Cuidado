export type ScreenName =
  | 'Splash'
  | 'Login'
  | 'Cadastro'
  | 'Home'
  | 'Agendamento'
  | 'MeusAgendamentos'
  | 'Perfil';

export type TipoProfissional = 'Médico' | 'Veterinário';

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