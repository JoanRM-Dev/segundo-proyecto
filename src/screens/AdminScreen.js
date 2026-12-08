import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signOut } from 'firebase/auth';
import { Picker } from '@react-native-picker/picker';
import { collection, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export default function AdminScreen() {
  const [reportes, setReportes] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);

  useEffect(() => {
    const unsubscribeReportes = onSnapshot(
      collection(db, 'reportes'),
      (snapshot) => {
        setReportes(snapshot.docs.map((documento) => ({ id: documento.id, ...documento.data() })));
      },
      (error) => {
        console.error('Error al obtener reportes:', error);
        Alert.alert('Error', `No se pudieron cargar los reportes.\n${error.code || error.message}`);
      },
    );

    const consultaTecnicos = query(collection(db, 'usuarios'), where('rol', '==', 'tecnico'));
    const unsubscribeTecnicos = onSnapshot(
      consultaTecnicos,
      (snapshot) => {
        const listaTecnicos = snapshot.docs
          .map((documento) => documento.data())
          .filter((tecnico) => typeof tecnico.email === 'string' && tecnico.email.trim())
          .sort((a, b) => a.email.localeCompare(b.email));
        setTecnicos(listaTecnicos);
      },
      (error) => {
        console.error('Error al obtener técnicos:', error);
        Alert.alert('Error', `No se pudieron cargar los técnicos.\n${error.code || error.message}`);
      },
    );

    return () => {
      unsubscribeReportes();
      unsubscribeTecnicos();
    };
  }, []);

  const asignarTecnico = async (idReporte, correoTecnico) => {
    if (!correoTecnico) return;

    try {
      await updateDoc(doc(db, 'reportes', idReporte), { tecnicoAsignado: correoTecnico });
      Alert.alert('Éxito', `Técnico asignado: ${correoTecnico}`);
    } catch (error) {
      console.error('Error al asignar técnico:', error);
      Alert.alert('Error', `No se pudo asignar el técnico.\n${error.code || error.message}`);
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
        ListEmptyComponent={<Text style={styles.empty}>No hay reportes todavía.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>Reporte</Text>
            <Text>Ubicación: {item.ubicacion || 'Sin especificar'}</Text>
            <Text>Descripción: {item.descripcion || 'Sin descripción'}</Text>
            <Text>Estado: {item.estado || 'Sin estado'}</Text>
            <Text>Reportado por: {item.usuarioReportador || 'Desconocido'}</Text>
            <Text>Técnico asignado: {item.tecnicoAsignado || 'Ninguno'}</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={item.tecnicoAsignado || ''}
                onValueChange={(correoTecnico) => asignarTecnico(item.id, correoTecnico)}
              >
                <Picker.Item label="Seleccionar técnico..." value="" />
                {tecnicos.map((tecnico) => (
                  <Picker.Item
                    key={tecnico.email}
                    label={tecnico.nombre ? `${tecnico.nombre} (${tecnico.email})` : tecnico.email}
                    value={tecnico.email}
                  />
                ))}
              </Picker>
            </View>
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
  pickerContainer: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginTop: 10 },
  logoutContainer: { padding: 20 },
  logoutButton: { backgroundColor: '#2e24f3', padding: 15, borderRadius: 8, alignItems: 'center' },
  logoutText: { color: '#fff', fontWeight: 'bold' },
});
