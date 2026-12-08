import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import ReportadorScreen from '../screens/ReportadorScreen';
import TecnicoScreen from '../screens/TecnicoScreen';
import AdminScreen from '../screens/AdminScreen';

const Stack = createNativeStackNavigator();

export default function StackNavigator({ isAuthenticated }) {
  return (
    <Stack.Navigator
      key={isAuthenticated ? 'authenticated' : 'unauthenticated'}
      initialRouteName={isAuthenticated ? 'Home' : 'Login'}
    >
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Gestión de mantenimiento y reportes', headerShown: false }} />
          <Stack.Screen name="ReportadorScreen" component={ReportadorScreen} options={{ title: 'Reportar mantenimiento' }} />
          <Stack.Screen name="TecnicoScreen" component={TecnicoScreen} options={{ title: 'Tareas de mantenimiento' }} />
          <Stack.Screen name="AdminScreen" component={AdminScreen} options={{ title: 'Panel de Administración' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="RegisterScreen" component={RegisterScreen} options={{ title: 'Registro' }} />
        </>
      )}
    </Stack.Navigator>
  );
}