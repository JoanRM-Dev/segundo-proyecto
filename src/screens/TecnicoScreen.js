import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signOut } from 'firebase/auth';
import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export default function TecnicoScreen() {
  const [reportes, setReportes] = useState([]);

  useEffect(() => {
    const correoTecnico = auth.currentUser?.email;
    if (!correoTecnico) {
      Alert.alert('Error', 'No se encontró el correo del técnico autenticado.');
      return undefined;
    }

    const unsubscribe = onSnapshot(
      collection(db, 'reportes'),
      (snapshot) => {
        const reportesAsignados = snapshot.docs
          .map((documento) => ({ id: documento.id, ...documento.data() }))
          .filter((reporte) => reporte.tecnicoAsignado === correoTecnico);
        setReportes(reportesAsignados);
      },
      (error) => {
        console.error('Error al obtener reportes:', error);
        Alert.alert('Error', `No se pudieron cargar tus reportes.\n${error.code || error.message}`);
      },
    );

    return unsubscribe;
  }, []);

  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await updateDoc(doc(db, 'reportes', id), { estado: nuevoEstado });
      Alert.alert('Éxito', 'Estado actualizado.');
    } catch (error) {
      console.error('Error al actualizar reporte:', error);
      Alert.alert('Error', `No se pudo actualizar el reporte.\n${error.code || error.message}`);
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
      <FlatList
        data={reportes}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No tienes reportes asignados.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>Reporte</Text>
            <Text>Ubicación: {item.ubicacion || 'Sin especificar'}</Text>
            <Text>Descripción: {item.descripcion || 'Sin descripción'}</Text>
            <Text>Estado: {item.estado || 'Sin estado'}</Text>
            <TouchableOpacity style={styles.button} onPress={() => cambiarEstado(item.id, 'en proceso')}>
              <Text style={styles.buttonText}>Marcar en proceso</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => cambiarEstado(item.id, 'terminado')}>
              <Text style={styles.buttonText}>Marcar terminado</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <View style={styles.logoutContainer}>
        <TouchableOpacity style={styles.logoutButton} onPress={cerrarSesion}>
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { padding: 15, margin: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 10 },
  title: { fontWeight: 'bold', marginBottom: 5 },
  empty: { padding: 20, color: '#666', textAlign: 'center' },
  button: { backgroundColor: '#2e24f3', padding: 10, borderRadius: 8, marginTop: 5, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  logoutContainer: { padding: 20 },
  logoutButton: { backgroundColor: '#333', padding: 15, borderRadius: 8, alignItems: 'center' },
  logoutText: { color: '#fff', fontWeight: 'bold' },
});
