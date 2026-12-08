import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export default function HomeScreen({ navigation }) {
  const [cargando, setCargando] = useState(true);
  const [errorPerfil, setErrorPerfil] = useState('');

  useEffect(() => {
    let activo = true;
    let timeoutId;
    const mostrarError = (mensaje, error) => {
      if (!activo) return;
      if (error) console.error('Error al obtener los datos del usuario:', error);
      clearTimeout(timeoutId);
      setErrorPerfil(mensaje);
      setCargando(false);
    };

    const emailUsuario = auth.currentUser?.email;
    if (!emailUsuario) {
      mostrarError('No hay un correo de usuario autenticado.');
      return () => {
        activo = false;
      };
    }

    timeoutId = setTimeout(() => {
      mostrarError(`No se encontró el perfil de ${emailUsuario} en Firestore.`);
    }, 10000);

    const unsubscribe = onSnapshot(
      doc(db, 'usuarios', emailUsuario),
      (docSnap) => {
        if (!docSnap.exists()) return;

        const valorRol = docSnap.data().rol;
        const rol = typeof valorRol === 'string' ? valorRol.trim().toLowerCase() : '';
        const pantallaPorRol = {
          reportador: 'ReportadorScreen',
          tecnico: 'TecnicoScreen',
          admin: 'AdminScreen',
        };
        const pantalla = Object.prototype.hasOwnProperty.call(pantallaPorRol, rol)
          ? pantallaPorRol[rol]
          : undefined;

        if (!pantalla) {
          mostrarError(`El rol "${rol || 'sin asignar'}" no es reconocido.`);
          return;
        }

        if (activo) {
          clearTimeout(timeoutId);
          navigation.reset({ index: 0, routes: [{ name: pantalla }] });
        }
      },
      (error) => {
        mostrarError(error.code ? `${error.message} (${error.code})` : error.message, error);
      },
    );

    return () => {
      activo = false;
      clearTimeout(timeoutId);
      unsubscribe();
    };
  }, [navigation]);

  const cerrarSesion = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      setErrorPerfil('No se pudo cerrar la sesión.');
    }
  };

  if (cargando) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2e24f3" />
        <Text>Cargando información...</Text>
      </View>
    );
  }

  if (errorPerfil) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{errorPerfil}</Text>
        <TouchableOpacity style={styles.button} onPress={cerrarSesion}>
          <Text style={styles.buttonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', padding: 20 },
  error: { color: '#b00020', fontSize: 16, marginBottom: 20, textAlign: 'center' },
  button: { backgroundColor: '#2e24f3', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});
