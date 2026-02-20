import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator,
  Alert 
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Colors } from '../../../constants/Colors';
import { Poppins } from '../../../constants/Typography';
import api from '../../../services/api';
import Toast from 'react-native-toast-message';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

export default function FulfillDonation() {
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  
  // Data from previous screen or manual input
  const [form, setForm] = useState({
    donorId: '', // You can scan a QR or enter ID
    requestId: params.requestId as string || '',
    bloodGroup: params.bloodGroup as string || 'O+',
    unitsDonated: '1',
    patientName: params.patientName as string || ''
  });

  const handleFulfillment = async () => {
    if (!form.donorId || !form.unitsDonated) {
      return Toast.show({
        type: 'error',
        text1: 'Missing Info',
        text2: 'Please enter Donor ID and Units.'
      });
    }

    Alert.alert(
      "Confirm Donation",
      `Are you sure you want to add ${form.unitsDonated} units of ${form.bloodGroup} to inventory?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Confirm", 
          onPress: async () => {
            setLoading(true);
            try {
              // Calls your exports.completeDonation controller
              await api.post('/hospital/complete-donation', {
                donorId: form.donorId,
                requestId: form.requestId,
                bloodGroup: form.bloodGroup,
                unitsDonated: parseInt(form.unitsDonated),
                patientName: form.patientName
              });

              Toast.show({
                type: 'success',
                text1: 'Donation Completed',
                text2: 'Inventory updated and records synced! ✅'
              });

              router.replace('/(tabs)/history');
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: 'Sync Error',
                text2: error.response?.data?.message || 'Transaction failed'
              });
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="check-decagram" size={40} color={Colors.success} />
        <Text style={styles.title}>Fulfill Request</Text>
        <Text style={styles.subtitle}>Complete this transaction to update blood stock</Text>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.label}>Donor ID / UUID</Text>
        <View style={styles.inputWrapper}>
          <Feather name="user" size={18} color={Colors.textMuted} />
          <TextInput 
            style={styles.input}
            placeholder="Paste Donor ID here"
            value={form.donorId}
            onChangeText={(v) => setForm({...form, donorId: v})}
          />
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
             <Text style={styles.label}>Blood Group</Text>
             <View style={[styles.inputWrapper, styles.disabledInput]}>
               <Text style={styles.inputText}>{form.bloodGroup}</Text>
             </View>
          </View>
          <View style={{ flex: 1, marginLeft: 15 }}>
             <Text style={styles.label}>Units Donated</Text>
             <View style={styles.inputWrapper}>
               <TextInput 
                  style={styles.input}
                  keyboardType="number-pad"
                  value={form.unitsDonated}
                  onChangeText={(v) => setForm({...form, unitsDonated: v})}
               />
             </View>
          </View>
        </View>

        <Text style={styles.label}>Patient Reference</Text>
        <View style={[styles.inputWrapper, styles.disabledInput]}>
          <Text style={styles.inputText}>{form.patientName || 'Voluntary'}</Text>
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
          onPress={handleFulfillment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>Verify & Complete</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 24 },
  header: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  title: { fontFamily: 'Poppins-Bold', fontSize: 24, color: Colors.secondary, marginTop: 10 },
  subtitle: { fontFamily: 'Poppins-Regular', fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
  formCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  label: { fontFamily: 'Poppins-Medium', fontSize: 13, color: Colors.textSecondary, marginBottom: 8, marginTop: 15 },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#F9FAFB', 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: Colors.border, 
    paddingHorizontal: 15, 
    height: 55 
  },
  input: { flex: 1, marginLeft: 10, fontFamily: 'Poppins-Regular', fontSize: 15, color: Colors.secondary },
  inputText: { marginLeft: 10, fontFamily: 'Poppins-SemiBold', fontSize: 15, color: Colors.textSecondary },
  disabledInput: { backgroundColor: '#F1F5F9', borderColor: '#E2E8F0' },
  row: { flexDirection: 'row', width: '100%' },
  submitBtn: { 
    backgroundColor: Colors.success, 
    borderRadius: 12, 
    height: 55, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 35,
    shadowColor: Colors.success,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4
  },
  submitBtnText: { color: '#fff', fontFamily: 'Poppins-Bold', fontSize: 16 }
});