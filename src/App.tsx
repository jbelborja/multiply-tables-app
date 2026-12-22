import '../global.css';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './navigation/types';
import { ActivityIndicator, View, Text } from 'react-native';

import HomeScreen from './screens/HomeScreen';
import PracticaScreen from './screens/PracticaScreen';
import SummaryScreen from './screens/SummaryScreen';
import LoginScreen from './screens/LoginScreen';
import ProfileScreen from './screens/ProfileScreen';
import RegisterScreen from './screens/RegisterScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import AndroidUpdateModal from './components/AndroidUpdateModal';

import { AuthProvider, useAuth } from './context/AuthContext';
import { SessionProvider } from './context/SessionContext';

import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { theme } from './styles/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator<RootStackParamList>();

function CustomDrawerContent(props: any) {
  const { user, isGuest, logout } = useAuth();
  const userInitial = user?.email ? user.email[0].toUpperCase() : '?';

  return (
    <DrawerContentScrollView {...props}>
      <View className="mb-2.5 flex-row items-center border-b border-[#e5e7eb] bg-white p-5">
        <View className="mr-4 h-[50px] w-[50px] items-center justify-center rounded-full bg-[#7c3aed]">
          <Text className="text-xl font-bold text-white">
            {userInitial}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-[#111827]" numberOfLines={1}>
            {isGuest || user?.isAnonymous ? 'Usuario invitado' : user?.email}
          </Text>
          <Text className="text-xs text-[#4b5563]">
            MultiTable Hero
          </Text>
        </View>
      </View>
      <DrawerItemList {...props} />
      <DrawerItem
        label="Cerrar Sesión"
        onPress={logout}
        labelStyle={{ fontWeight: '700', color: '#ef4444' }}
      />
    </DrawerContentScrollView>
  );
}

function AuthenticatedNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: '#ffffff',
        },
        headerTitleStyle: {
          color: '#172554',
          fontWeight: '800',
        },
        headerTintColor: '#526cf5',
        headerShadowVisible: false,
        drawerActiveTintColor: '#526cf5',
        drawerInactiveTintColor: '#71809d',
      }}
    >
      <Drawer.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Inicio' }}
      />
      <Drawer.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Mi Perfil' }}
      />
      {/* Quiz and Summary stay in Stack but can be accessed from Home */}
    </Drawer.Navigator>
  );
}

function AppNavigator() {
  const { user, loading, isGuest } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#f5f8ff]">
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{
        contentStyle: { backgroundColor: '#f5f8ff' },
        headerStyle: { backgroundColor: '#ffffff' },
        headerTintColor: '#526cf5',
        headerTitleStyle: { color: '#172554', fontWeight: '800' },
        headerShadowVisible: false,
      }}>
        {user || isGuest ? (
          <>
            <Stack.Screen
              name="Main"
              component={AuthenticatedNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Practica"
              component={PracticaScreen}
              options={{ title: 'Práctica de Tablas' }}
            />
            <Stack.Screen
              name="Summary"
              component={SummaryScreen}
              options={{ headerShown: false }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: 'Crear Cuenta' }}
            />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{ title: 'Recuperar Contraseña' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SessionProvider>
        <AppNavigator />
        <AndroidUpdateModal />
      </SessionProvider>
    </AuthProvider>
  );
}
