import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { getPerfilMedico } from '../services/api';

interface PerfilMedico {
  nome: string;
  email: string;
  telefone?: string;
  tipo: string;
  especialidade: string;
  registro_profissional: string;
  clinica: string;
  valor_consulta: number;
  foto_url?: string | null;
}

interface Props {
  onSair: () => void;
}

export function MedicoPerfilScreen({ onSair }: Props) {
  const [perfil, setPerfil] = useState<PerfilMedico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregarPerfil() {
      try {
        const dados = await getPerfilMedico();
        setPerfil(dados);
      } catch (error) {
        setErro('Não foi possível carregar o perfil.');
        console.error(error);
      } finally {
        setCarregando(false);
      }
    }

    carregarPerfil();
  }, []);

  if (carregando) {
    return (
      <View style={styles.centralizado}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.textoCarregando}>
          Carregando perfil...
        </Text>
      </View>
    );
  }

  if (erro || !perfil) {
    return (
      <View style={styles.centralizado}>
        <Text style={styles.erro}>
          {erro || 'Perfil não encontrado.'}
        </Text>

        <TouchableOpacity
          style={styles.botaoSair}
          onPress={onSair}
        >
          <Text style={styles.textoBotaoSair}>Sair da conta</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.cabecalho}>
        {perfil.foto_url ? (
          <Image
            source={{ uri: perfil.foto_url }}
            style={styles.foto}
          />
        ) : (
          <View style={styles.fotoPadrao}>
            <Text style={styles.inicial}>
              {perfil.nome.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <Text style={styles.nome}>{perfil.nome}</Text>

        <Text style={styles.especialidade}>
          {perfil.especialidade}
        </Text>
      </View>

      <View style={styles.cartao}>
        <Text style={styles.titulo}>Dados profissionais</Text>

        <Text style={styles.rotulo}>Tipo de profissional</Text>
        <Text style={styles.valor}>{perfil.tipo}</Text>

        <Text style={styles.rotulo}>Registro profissional</Text>
        <Text style={styles.valor}>
          {perfil.registro_profissional}
        </Text>

        <Text style={styles.rotulo}>Especialidade</Text>
        <Text style={styles.valor}>{perfil.especialidade}</Text>

        <Text style={styles.rotulo}>Clínica</Text>
        <Text style={styles.valor}>{perfil.clinica}</Text>

        <Text style={styles.rotulo}>Valor da consulta</Text>
        <Text style={styles.valor}>
          {Number(perfil.valor_consulta).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </Text>
      </View>

      <View style={styles.cartao}>
        <Text style={styles.titulo}>Dados pessoais</Text>

        <Text style={styles.rotulo}>Nome completo</Text>
        <Text style={styles.valor}>{perfil.nome}</Text>

        <Text style={styles.rotulo}>E-mail</Text>
        <Text style={styles.valor}>{perfil.email}</Text>

        <Text style={styles.rotulo}>Telefone</Text>
        <Text style={styles.valor}>
          {perfil.telefone || 'Não informado'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.botaoSair}
        onPress={onSair}
      >
        <Text style={styles.textoBotaoSair}>Sair da conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F9',
    padding: 16,
  },
  centralizado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  textoCarregando: {
    marginTop: 12,
    color: '#555',
  },
  erro: {
    color: '#D32F2F',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  cabecalho: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  foto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },
  fotoPadrao: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#DCE8F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  inicial: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  nome: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222',
  },
  especialidade: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  cartao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
  },
  titulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 16,
  },
  rotulo: {
    fontSize: 13,
    color: '#777',
    marginTop: 10,
  },
  valor: {
    fontSize: 16,
    color: '#222',
    fontWeight: '500',
    marginTop: 3,
  },
  botaoSair: {
    backgroundColor: '#D32F2F',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 30,
  },
  textoBotaoSair: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});