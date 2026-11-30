import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ScreenName } from '../types';

interface Props {
  userName: string;
  userEmail: string;
  setCurrentScreen: (screen: ScreenName) => void;
  profileImage: string | null;
  setProfileImage: (uri: string | null) => void;
  handleLogout: () => void;
}

export const PerfilScreen: React.FC<Props> = ({
  userName,
  userEmail,
  setCurrentScreen,
  profileImage,
  setProfileImage,
  handleLogout,
}) => {
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permissão necessária', 'Você precisa dar permissão para acessar a galeria.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  };

    const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        'Permissão necessária',
        'Você precisa permitir o acesso à câmera.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  };

  return (
    <ScrollView style={styles.scrollContent}>
      <Text style={styles.pageTitle}>Meu Perfil</Text>

      <View style={styles.profileBox}>
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              'Alterar foto de perfil',
              'Escolha uma opção:',
              [
                { text: 'Câmera', onPress: takePhoto },
                { text: 'Galeria', onPress: pickImage },
                { text: 'Cancelar', style: 'cancel' },
              ]
            );
          }}
          activeOpacity={0.8}
          style={styles.avatarContainer}
        >
          {profileImage ? (
            <Image
              source={{ uri: profileImage }}
              style={styles.avatarImage}
            />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(userName || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.helperText}>Toque no avatar para alterar a foto</Text>

        <Text style={styles.profileLabel}>Nome:</Text>
        <Text style={styles.profileName}>{userName}</Text>

        <Text style={styles.profileLabel}>E-mail:</Text>
        <Text style={styles.profileEmail}>{userEmail}</Text>
      </View>

      <TouchableOpacity style={styles.dangerButton} onPress={handleLogout}>
        <Text style={styles.buttonText}>Sair da Conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: { flex: 1, padding: 20 },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: '#212121', marginBottom: 15 },
  profileBox: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#00897B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  avatarImage: { width: 70, height: 70, borderRadius: 35, marginBottom: 5 },
  avatarText: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold' },
  helperText: { fontSize: 11, color: '#838388', marginBottom: 15 },
  profileLabel: { fontSize: 12, color: '#838388', marginTop: 10 },
  profileName: { fontSize: 20, fontWeight: 'bold', color: '#333333' },
  profileEmail: { fontSize: 15, color: '#00897B', fontWeight: '500' },
  dangerButton: {
    backgroundColor: '#D32F2F',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },

    avatarContainer: {
    width: 70,
    height: 70,
    marginBottom: 5,
  },
});