import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView 
} from 'react-native';
import { MaterialIcons, Feather, FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/Colors';
import { Poppins } from '../../constants/Typography';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

export default function HospitalLogin() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      return Toast.show({
        type: 'error',
        text1: 'Required',
        text2: 'Please enter both credentials'
      });
    }

    setLoading(true);
    try {
      // Matches your backend login flow
      const res = await api.post('/auth/login', { 
        email: email.toLowerCase().trim(), 
        password 
      });

      // Show success feedback
      Toast.show({
        type: 'success',
        text1: 'Access Granted',
        text2: 'Welcome to the Hospital Portal'
      });

      // Save token and navigate to (tabs)
      await signIn(res.data.token);
      
    } catch (err: any) {
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: err.response?.data?.message || 'Invalid Hospital Credentials'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <FontAwesome5 name="hospital-alt" size={40} color={Colors.primary} />
          </View>
          <Text style={styles.title}>BloodLink</Text>
          <Text style={styles.subtitle}>Hospital Administration Portal</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Official Email</Text>
          <View style={styles.inputWrapper}>
            <Feather name="mail" size={18} color={Colors.textMuted} style={styles.icon} />
            <TextInput 
              style={styles.input} 
              placeholder="hospital@medical.com" 
              value={email} 
              onChangeText={setEmail} 
              autoCapitalize="none" 
              keyboardType="email-address"
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrapper}>
            <Feather name="lock" size={18} color={Colors.textMuted} style={styles.icon} />
            <TextInput 
              style={styles.input} 
              placeholder="••••••••" 
              secureTextEntry={!showPassword} 
              value={password} 
              onChangeText={setPassword} 
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Feather name={showPassword ? "eye" : "eye-off"} size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && { opacity: 0.8 }]} 
            onPress={handleLogin} 
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.btnContent}>
                <Text style={styles.buttonText}>Authorize Session</Text>
                <MaterialIcons name="verified-user" size={20} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Need technical support?</Text>
          <TouchableOpacity>
            <Text style={styles.linkText}> Contact Administrator</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  logoContainer: { 
    width: 80, 
    height: 80, 
    borderRadius: 24, 
    backgroundColor: Colors.primaryLight, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: 15
  },
  title: { fontFamily: Poppins.bold, fontSize: 28, color: Colors.secondary },
  subtitle: { fontFamily: Poppins.medium, fontSize: 14, color: Colors.textSecondary },
  form: { width: '100%' },
  label: { fontFamily: Poppins.medium, fontSize: 13, color: Colors.secondary, marginBottom: 8, marginTop: 18 },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#F8FAFC', 
    borderRadius: 15, 
    borderWidth: 1, 
    borderColor: Colors.border, 
    paddingHorizontal: 15, 
    height: 60 
  },
  icon: { marginRight: 12 },
  input: { flex: 1, fontFamily: Poppins.regular, fontSize: 16, color: Colors.secondary },
  button: { 
    backgroundColor: Colors.secondary, 
    borderRadius: 15, 
    height: 60, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 35,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  btnContent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  buttonText: { color: '#fff', fontFamily: Poppins.bold, fontSize: 16 },
  footer: { marginTop: 40, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  footerText: { fontFamily: Poppins.regular, fontSize: 14, color: Colors.textSecondary },
  linkText: { fontFamily: Poppins.bold, fontSize: 14, color: Colors.primary }
});