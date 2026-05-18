import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import ChatScreen from './src/screens/ChatScreen';
import CasesScreen from './src/screens/CasesScreen';
import CustomersScreen from './src/screens/CustomersScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: '#0f0f13', borderBottomColor: '#2a2a3e', borderBottomWidth: 1 },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          tabBarStyle: { backgroundColor: '#0f0f13', borderTopColor: '#2a2a3e' },
          tabBarActiveTintColor: '#6366f1',
          tabBarInactiveTintColor: '#475569',
          tabBarIcon: ({ focused, color, size }) => {
            const icons = {
              Sohbet: focused ? 'chatbubble' : 'chatbubble-outline',
              Vakalar: focused ? 'folder' : 'folder-outline',
              Müşteriler: focused ? 'people' : 'people-outline',
              Ayarlar: focused ? 'settings' : 'settings-outline',
            };
            return <Ionicons name={icons[route.name]} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Sohbet" component={ChatScreen} options={{ title: 'Ops Asistan' }} />
        <Tab.Screen name="Vakalar" component={CasesScreen} />
        <Tab.Screen name="Müşteriler" component={CustomersScreen} />
        <Tab.Screen name="Ayarlar" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
