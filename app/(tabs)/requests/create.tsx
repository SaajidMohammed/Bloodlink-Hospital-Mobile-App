import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Colors } from '../../../constants/Colors';
import { Poppins } from '../../../constants/Typography';
import api from '../../../services/api';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function CreateRequest() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    bloodGroup: 'O+',
    unitsRequired: '',
    reason: '',
    patientName: ''
  });

  const handleSubmit = async () => {
    if (!form.unitsRequired || !form.patientName) {
      return Toast.show({ type: 'error', text1: 'Required', text2: 'Please fill all fields' });
    }

    setLoading(true);
    try {
      await api.post('/hospital/request', {
        ...form,
        unitsRequired: parseInt(form.unitsRequired)
      });
      Toast.show({ type: 'success', text1: 'Broadcast Live!', text2: 'Nearby donors have been alerted.' });
      router.back();
    } catch (e) {
      Toast.show({ type: 'error', text1: 'Failed', text2: 'Broadcast could not be sent' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Emergency Broadcast</Text>
      
      <Text style={styles.label}>Blood Group</Text>
      <View style={styles.chipContainer}>
        {BLOOD_GROUPS.map(bg => (
          <TouchableOpacity 
            key={bg} 
            style={[styles.chip, form.bloodGroup === bg && styles.activeChip]}
            onPress={() => setForm({...form, bloodGroup: bg})}
          >
            <Text style={[styles.chipText, form.bloodGroup === bg && styles.activeChipText]}>{bg}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Units Required</Text>
      <TextInput 
        style={styles.input} 
        keyboardType="number-pad" 
        placeholder="e.g. 3" 
        onChangeText={(v) => setForm({...form, unitsRequired: v})}
      />

      <Text style={styles.label}>Patient Name</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Full name of patient" 
        onChangeText={(v) => setForm({...form, patientName: v})}
      />

      <Text style={styles.label}>Reason / Urgency</Text>
      <TextInput 
        style={[styles.input, { height: 100 }]} 
        multiline 
        placeholder="e.g. Scheduled surgery tomorrow" 
        onChangeText={(v) => setForm({...form, reason: v})}
      />

      <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Broadcast Now</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 24 },
  title: { fontFamily: Poppins.bold, fontSize: 24, marginBottom: 20 },
  label: { fontFamily: Poppins.medium, fontSize: 14, color: Colors.secondary, marginTop: 15, marginBottom: 8 },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: Colors.border },
  activeChip: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontFamily: Poppins.medium, color: Colors.textSecondary },
  activeChipText: { color: '#fff' },
  input: { backgroundColor: '#F9FAFB', borderRadius: 12, padding: 15, fontFamily: Poppins.regular, borderWidth: 1, borderColor: Colors.border },
  btn: { backgroundColor: Colors.primary, borderRadius: 12, height: 55, justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  btnText: { color: '#fff', fontFamily: Poppins.bold, fontSize: 16 }
});