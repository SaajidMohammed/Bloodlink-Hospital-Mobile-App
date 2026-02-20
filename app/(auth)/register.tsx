import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { MaterialIcons, Feather, FontAwesome5 } from '@expo/vector-icons';
import { router, Link } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { Poppins } from '../../constants/Typography';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

export default function HospitalRegister() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [form, setForm] = useState({
    hospitalName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    password: '',
  });

  const handleRegister = async () => {
    // 1. Validation
    if (!form.hospitalName || !form.email || !form.password || !form.city) {
      return Toast.show({
        type: 'error',
        text1: 'Required Fields',
        text2: 'Please fill in all essential hospital details.'
      });
    }

    setLoading(true);
    try {
      // 2. Prepare payload to match your backend role-based registration
      const payload = {
        email: form.email.toLowerCase().trim(),
        password: form.password,
        role: 'HOSPITAL',
        profileData: {
          hospitalName: form.hospitalName,
          phone: form.phone,
          address: form.address,
          city: form.city
        }
      };

      await api.post('/auth/register', payload);

      Toast.show({
        type: 'success',
        text1: 'Registration Submitted',
        text2: 'Account created! Please login to continue.'
      });

      // Redirect to login
      setTimeout(() => {
        router.replace('/(auth)/login');
      }, 1500);

    } catch (err: any) {
      Toast.show({
        type: 'error',
        text1: 'Registration Failed',
        text2: err.response?.data?.message || 'Could not register hospital'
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
          <Text style={styles.title}>Partner with Us</Text>
          <Text style={styles.subtitle}>Register your facility to join the lifesaving network</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Hospital Name</Text>
          <View style={styles.inputWrapper}>
            <FontAwesome5 name="hospital" size={16} color={Colors.textMuted} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="e.g. City General Hospital"
              onChangeText={(v) => setForm({ ...form, hospitalName: v })}
            />
          </View>

          <Text style={styles.label}>Official Email</Text>
          <View style={styles.inputWrapper}>
            <Feather name="mail" size={18} color={Colors.textMuted} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="admin@hospital.com"
              keyboardType="email-address"
              autoCapitalize="none"
              onChangeText={(v) => setForm({ ...form, email: v })}
            />
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Phone</Text>
              <View style={styles.inputWrapper}>
                <Feather name="phone" size={16} color={Colors.textMuted} />
                <TextInput
                  style={[styles.input, { marginLeft: 8 }]}
                  placeholder="Contact No."
                  keyboardType="phone-pad"
                  onChangeText={(v) => setForm({ ...form, phone: v })}
                />
              </View>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.label}>City</Text>
              <View style={styles.inputWrapper}>
                <Feather name="map-pin" size={16} color={Colors.textMuted} />
                <TextInput
                  style={[styles.input, { marginLeft: 8 }]}
                  placeholder="City"
                  onChangeText={(v) => setForm({ ...form, city: v })}
                />
              </View>
            </View>
          </View>

          <Text style={styles.label}>Full Address</Text>
          <View style={styles.inputWrapper}>
            <MaterialIcons name="location-on" size={18} color={Colors.textMuted} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Street, Area, Pincode"
              onChangeText={(v) => setForm({ ...form, address: v })}
            />
          </View>

          <Text style={styles.label}>Secure Password</Text>
          <View style={styles.inputWrapper}>
            <Feather name="lock" size={18} color={Colors.textMuted} style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              onChangeText={(v) => setForm({ ...form, password: v })}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Feather name={showPassword ? "eye" : "eye-off"} size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.8 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Register Hospital</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already registered? </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity>
              <Text style={styles.linkText}>Login Portal</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { padding: 24, paddingBottom: 50 },
  header: { marginTop: 40, marginBottom: 30 },
  title: { fontFamily: Poppins.bold, fontSize: 28, color: Colors.secondary },
  subtitle: { fontFamily: Poppins.regular, fontSize: 14, color: Colors.textSecondary, marginTop: 5 },
  form: { width: '100%' },
  label: { fontFamily: Poppins.medium, fontSize: 13, color: Colors.secondary, marginBottom: 8, marginTop: 15 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 15,
    height: 55
  },
  icon: { marginRight: 12 },
  input: { flex: 1, fontFamily: Poppins.regular, fontSize: 15, color: Colors.secondary },
  row: { flexDirection: 'row' },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    height: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 35,
    elevation: 4
  },
  buttonText: { color: '#fff', fontFamily: Poppins.bold, fontSize: 16 },
  footer: { marginTop: 25, flexDirection: 'row', justifyContent: 'center' },
  footerText: { fontFamily: Poppins.regular, fontSize: 14, color: Colors.textSecondary },
  linkText: { fontFamily: Poppins.bold, fontSize: 14, color: Colors.primary }
});