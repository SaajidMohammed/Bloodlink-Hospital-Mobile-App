import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';

interface AuthContextType {
  hospitalToken: string | null;
  isLoading: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [hospitalToken, setHospitalToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing token on app startup
  useEffect(() => {
    const loadToken = async () => {
      try {
        const token = await SecureStore.getItemAsync('hospitalToken');
        if (token) {
          setHospitalToken(token);
        }
      } catch (e) {
        console.error("Failed to load hospital token", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadToken();
  }, []);

  const signIn = async (token: string) => {
    try {
      await SecureStore.setItemAsync('hospitalToken', token);
      setHospitalToken(token);
      // Navigate to the hospital dashboard immediately after login
      router.replace('/(tabs)');
    } catch (e) {
      console.error("Failed to save token", e);
    }
  };

  const signOut = async () => {
    try {
      await SecureStore.deleteItemAsync('hospitalToken');
      setHospitalToken(null);
      // Send user back to the login screen
      router.replace('/(auth)/login');
    } catch (e) {
      console.error("Failed to delete token", e);
    }
  };

  return (
    <AuthContext.Provider value={{ hospitalToken, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};