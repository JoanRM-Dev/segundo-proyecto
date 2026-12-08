import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { signOut } from 'firebase/auth';
import { addDoc, collection } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export default function ReportadorScreen() {
  const [ubicacion, setUbicacion] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const enviarReporte = async () => {
    const ubicacionLimpia = ubicacion.trim();
    const descripcionLimpia = descripcion.trim();

    if (!ubicacionLimpia || !descripcionLimpia) {
      Alert.alert('Error', 'Completa todos los campos.');
      return;
    }

    const usuarioReportador = auth.currentUser?.email;
    if (!usuarioReportador) {
      Alert.alert('Error', 'No hay un usuario autenticado.');
      return;
    }

    try {
      await addDoc(collection(db, 'reportes'), {
        ubicacion: ubicacionLimpia,
        descripcion: descripcionLimpia,
        estado: 'pendiente',
        usuarioReportador,
        fecha: new Date().toISOString(),
      });
      Alert.alert('Éxito', 'Reporte enviado correctamente.');
      setUbicacion('');
      setDescripcion('');
    } catch (error) {
      console.error('Error al enviar reporte:', error);
      Alert.alert('Error', `No se pudo enviar el reporte.\n${error.code || error.message}`);
    }
  };

  const cerrarSesion = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      Alert.alert('Error', 'No se pudo cerrar sesión.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nuevo Reporte</Text>
      <TextInput style={styles.input} placeholder="Ubicación" value={ubicacion} onChangeText={setUbicacion} />
      <TextInput style={styles.input} placeholder="Descripción" value={descripcion} onChangeText={setDescripcion} />
      <TouchableOpacity style={styles.button} onPress={enviarReporte}>
        <Text style={styles.buttonText}>Enviar Reporte</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.logoutButton} onPress={cerrarSesion}>
        <Text style={styles.buttonText}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 8, marginBottom: 10 },
  button: { backgroundColor: '#2e24f3', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 15 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  logoutButton: { backgroundColor: '#333', padding: 15, borderRadius: 10, alignItems: 'center' },
});
