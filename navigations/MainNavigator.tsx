import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from '../screens/LoginScreen';
import DashboardClienteScreen from '../screens/DashboardClienteScreen';
import MovimientosClienteScreen from '../screens/MovimientosClienteScreen';
import MovimientosFormClienteScreen from '../screens/MovimientosFormClienteScreen';
import DashboardAdminScreen from '../screens/DashboardAdminScreen';
import MovimientosAdminScreen from '../screens/MovimientosAdminScreen';

import { colores } from '../styles/estilosGlobal';

const Stack = createStackNavigator();
const ClienteTab = createBottomTabNavigator();
const AdminTab = createBottomTabNavigator();

function ClienteTabs() {
  return (
    <ClienteTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colores.verde,
        tabBarInactiveTintColor: colores.textoSecundario,
      }}
    >
      <ClienteTab.Screen
        name="Cuenta"
        component={DashboardClienteScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} />,
        }}
      />
      <ClienteTab.Screen
        name="Movimientos"
        component={MovimientosClienteScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="swap-horizontal-outline" color={color} size={size} />,
        }}
      />
      <ClienteTab.Screen
        name="Operar"
        component={MovimientosFormClienteScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="cash-outline" color={color} size={size} />,
        }}
      />
    </ClienteTab.Navigator>
  );
}

function AdminTabs() {
  return (
    <AdminTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colores.verde,
        tabBarInactiveTintColor: colores.textoSecundario,
      }}
    >
      <AdminTab.Screen
        name="DashboardAdmin"
        component={DashboardAdminScreen}
        options={{
          title: 'Cuenta',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} />,
        }}
      />
      <AdminTab.Screen
        name="MovimientosAdmin"
        component={MovimientosAdminScreen}
        options={{
          title: 'Movimientos',
          tabBarIcon: ({ color, size }) => <Ionicons name="swap-horizontal-outline" color={color} size={size} />,
        }}
      />
    </AdminTab.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="ClienteTabs" component={ClienteTabs} />
          <Stack.Screen name="AdminTabs" component={AdminTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
