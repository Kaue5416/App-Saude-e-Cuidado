import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { ScreenName } from '../types';

interface Props {
  currentScreen: ScreenName;
  onNavigate: (screen: ScreenName) => void;
}

export const MedicoNavigation: React.FC<Props> = ({
  currentScreen,
  onNavigate,
}) => {
    const tabs: { label: string; screen: ScreenName }[] = [
    { label: 'Início', screen: 'MedicoHome' },
    { label: 'Consultas', screen: 'MedicoConsultas' },
    { label: 'Pacientes', screen: 'MedicoPacientes' },
    { label: 'Prontuários', screen: 'MedicoProntuarios' },
    { label: 'Perfil', screen: 'MedicoPerfil' },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.screen}
          style={styles.tab}
          onPress={() => onNavigate(tab.screen)}
        >
          <Text
            style={[
              styles.tabText,
              currentScreen === tab.screen && styles.activeText,
            ]}
          >
            {tab.label}
          </Text>

          {currentScreen === tab.screen && (
            <View style={styles.indicator} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingVertical: 12,
    justifyContent: 'space-around',
  },
  tab: {
    alignItems: 'center',
    flex: 1,
  },
  tabText: {
    fontSize: 12,
    color: '#777777',
    fontWeight: '500',
  },
  activeText: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
  indicator: {
    marginTop: 5,
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#2563EB',
  },
});
