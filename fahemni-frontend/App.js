import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider, useAppTheme } from './src/theme';
import { AuthProvider } from './src/auth';
import { LanguageProvider } from './src/i18n';
import SplashScreen from './src/pages/splash';
import LoginScreen from './src/pages/login';
import RegisterScreen from './src/pages/register';
import WelcomeScreen from './src/pages/welcome';
import ScanScreen from './src/pages/scan';
import ResultScreen from './src/pages/result';
import ProfileScreen from './src/pages/profile';
import HistoryScreen from './src/pages/history'; // [IA]
import SignsListScreen from './src/pages/signsList'; // [IA]
import ForgotPasswordScreen from './src/pages/forgotPassword'; // [RESET]
import TermsScreen from './src/pages/terms'; // [TERMS]


const Stack = createNativeStackNavigator();

function Root() {
  const { c, isDark } = useAppTheme();
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = { ...base, colors: { ...base.colors, background: c.bg } };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Scan" component={ScanScreen} />
        <Stack.Screen name="Result" component={ResultScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="Signs" component={SignsListScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}


export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <Root />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
