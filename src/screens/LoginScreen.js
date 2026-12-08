import React, { useState } from 'react';
import {ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View,} from 'react-native';
import { auth } from '../services/firebaseConfig';
import { signInWithEmailAndPassword } from 'firebase/auth';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Campos vacíos.'); return;}
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      console.log('Login exitoso:', userCredential.user.email);
    } catch (error) {
      console.error('Error en login:', error);
      Alert.alert('Error', 'Credenciales incorrectas.');
    } finally { setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Gestión de mantenimiento y reportes</Text>
        <TextInput style={styles.input} placeholder="Correo" onChangeText={setEmail} autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Contraseña" secureTextEntry onChangeText={setPassword} />
        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />) : (
            <Text style={styles.btnText}>INGRESAR</Text>)}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate("RegisterScreen")}>
          <Text style={styles.link}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { width: '85%', padding: 25, backgroundColor: '#f9f9f9', borderRadius: 25, elevation: 5 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 15, marginVertical: 8, borderWidth: 1, borderColor: '#eee' },
  button: { backgroundColor: '#2e24f3', padding: 15, borderRadius: 15, marginTop: 15, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  link: { color: '#2e24f3', textAlign: 'center', marginTop: 20, fontWeight: '600' },
});