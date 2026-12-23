import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LanguageProvider } from './src/context/LanguageContext';
import HomeScreen from './src/screens/HomeScreen';
import AuthScreen from './src/screens/AuthScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SymptomCheckerScreen from './src/screens/SymptomCheckerScreen';
import DiseaseGuideScreen from './src/screens/DiseaseGuideScreen';
import AssistantScreen from './src/screens/AssistantScreen';
import CropAdvisorScreen from './src/screens/CropAdvisorScreen';
import LifecycleScreen from './src/screens/LifecycleScreen';
import { colors } from './src/theme/colors';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { user } = useAuth();
  const isFarmerAuthenticated = Boolean(user && user.role !== 'ADMIN');

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      {!isFarmerAuthenticated ? (
        <Stack.Screen
          name="Auth"
          component={AuthScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'KrishiVision AI' }} />
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Farmer Profile' }} />
          <Stack.Screen name="Scanner" component={ScannerScreen} options={{ title: 'AI Crop Scanner' }} />
          <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'Scan History' }} />
          <Stack.Screen name="SymptomChecker" component={SymptomCheckerScreen} options={{ title: 'Symptom Checker' }} />
          <Stack.Screen name="DiseaseGuide" component={DiseaseGuideScreen} options={{ title: 'Disease Guide' }} />
          <Stack.Screen name="Assistant" component={AssistantScreen} options={{ title: 'AI Assistant' }} />
          <Stack.Screen name="CropAdvisor" component={CropAdvisorScreen} options={{ title: 'Soil & Crop Advisor' }} />
          <Stack.Screen name="Lifecycle" component={LifecycleScreen} options={{ title: 'Lifecycle Planner' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </LanguageProvider>
  );
}
