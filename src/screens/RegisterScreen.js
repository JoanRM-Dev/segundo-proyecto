import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [identificador, setIdentificador] = useState('');
  const [rol, setRol] = useState('reportador');
  const [loading, setLoading] = useState(false);

  const registrarUsuario = async () => {
    if (!email || !password || !nombre || !identificador) {
      Alert.alert('Error', 'Completa todos los campos.');
      return;
    }

    setLoading(true);
    let etapa = 'crear la cuenta en Firebase Authentication';

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      etapa = 'guardar el perfil en Firestore';
      await setDoc(doc(db, 'usuarios', userCredential.user.email), {
        nombre,
        identificador,
        rol,
        email: userCredential.user.email,
        fecha: new Date().toISOString(),
      });

      // Se conserva la sesión; App.js detecta el usuario y cambia automáticamente a Home.
      Alert.alert('Éxito', 'Usuario registrado. Sesión iniciada.');
    } catch (error) {
      console.error(`Error al ${etapa}:`, error);
      Alert.alert(
        'Error de registro',
        `No se pudo ${etapa}.\n${error.code || 'Sin código'}: ${error.message || 'Error desconocido'}`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Registro de Personal</Text>
        <TextInput style={styles.input} placeholder="Nombre Completo" onChangeText={setNombre} />
        <TextInput style={styles.input} placeholder="Matrícula o Nómina" onChangeText={setIdentificador} />
        <Text style={styles.label}>Rol en el sistema:</Text>
        <View style={styles.picker}>
          <Picker selectedValue={rol} onValueChange={setRol}>
            <Picker.Item label="Reportador (Maestros/Jefes)" value="reportador" />
            <Picker.Item label="Técnico (Mantenimiento)" value="tecnico" />
            <Picker.Item label="Administrador" value="admin" />
          </Picker>
        </View>
        <TextInput style={styles.input} placeholder="Correo Institucional" onChangeText={setEmail} autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Contraseña" secureTextEntry onChangeText={setPassword} />
        <TouchableOpacity style={styles.button} onPress={registrarUsuario} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>REGISTRAR</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', padding: 20, backgroundColor: '#f9f9f9', borderRadius: 20, elevation: 5 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 14, color: '#666', marginTop: 10 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginVertical: 8, borderWidth: 1, borderColor: '#ddd' },
  picker: { backgroundColor: '#fff', borderRadius: 10, marginVertical: 8, borderWidth: 1, borderColor: '#ddd' },
  button: { backgroundColor: '#2e24f3', padding: 15, borderRadius: 10, marginTop: 20, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' },
});