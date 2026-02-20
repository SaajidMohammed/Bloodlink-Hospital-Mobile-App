import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, RefreshControl, Text, Modal, TextInput, TouchableOpacity } from 'react-native';
import { Colors } from '../../../constants/Colors';
import { Poppins } from '../../../constants/Typography';
import { RequestItem } from '../../../components/RequestItem';
import api from '../../../services/api';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';

export default function RequestsScreen() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [selectedDonorId, setSelectedDonorId] = useState<string>('');
  const [units, setUnits] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRequests = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const res = await api.get('/hospital/my-requests');
      setRequests(res.data);
    } catch (e) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to load broadcasts' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/hospital/request/${id}`);
      setRequests(prev => prev.filter((r: any) => r.id !== id));
      Toast.show({ type: 'success', text1: 'Broadcast Closed' });
    } catch (e: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: e.response?.data?.message || 'Delete failed' });
    }
  };

  const handleUpdateDonorStatus = async (appointmentId: number, status: string) => {
    try {
      await api.patch('/hospital/update-appointment-status', { appointmentId, status });
      Toast.show({ type: 'success', text1: 'Status Updated' });
      fetchRequests(true);
    } catch (e: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: e.response?.data?.message || 'Update failed' });
    }
  };

  const handleFulfill = (request: any) => {
    const accepted = request.accepted_donors || [];
    if (accepted.length === 0) {
      return Toast.show({
        type: 'info',
        text1: 'No Accepted Donors',
        text2: 'Wait for a donor to respond and be accepted.'
      });
    }

    setSelectedRequest(request);
    setSelectedDonorId(accepted.length === 1 ? accepted[0].donor_id : '');
    setUnits('');
    setModalVisible(true);
  };

  const submitDonation = async () => {
    if (!selectedDonorId) {
      return Toast.show({ type: 'error', text1: 'Required', text2: 'Please select a donor' });
    }
    if (!units) {
      return Toast.show({ type: 'error', text1: 'Required', text2: 'Please enter units donated' });
    }

    const unitsNum = parseInt(units);
    if (unitsNum > selectedRequest.units_required) {
      return Toast.show({ type: 'error', text1: 'Invalid', text2: `Max units allowed: ${selectedRequest.units_required}` });
    }

    setSubmitting(true);
    try {
      // Find the selected donor's appointment_id
      const acceptedDonors = selectedRequest.accepted_donors || [];
      const selectedDonor = acceptedDonors.find((d: any) => d.donor_id === selectedDonorId);

      await api.post('/hospital/complete-donation', {
        requestId: selectedRequest.id,
        appointmentId: selectedDonor?.appointment_id || null,
        donorId: selectedDonorId,
        bloodGroup: selectedRequest.blood_group,
        patientName: selectedRequest.patient_name,
        unitsDonated: unitsNum,
      });
      Toast.show({ type: 'success', text1: 'Donation Logged', text2: 'Status updated successfully.' });
      setModalVisible(false);
      fetchRequests(true);
    } catch (e: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: e.response?.data?.message || 'Update failed' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !refreshing) return <ActivityIndicator style={styles.centered} color={Colors.primary} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={requests}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({ item }) => (
          <RequestItem
            request={item}
            onDelete={handleDelete}
            onFulfill={handleFulfill}
            onUpdateDonorStatus={handleUpdateDonorStatus}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchRequests(true)} tintColor={Colors.primary} />}
        ListEmptyComponent={<Text style={styles.empty}>No active broadcasts found.</Text>}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Fulfillment Center</Text>
            {selectedRequest && <Text style={styles.modalSub}>Patient: {selectedRequest.patient_name}</Text>}

            {selectedRequest && (
              <View style={styles.unitsBadge}>
                <Text style={styles.unitsBadgeText}>
                  {selectedRequest.units_required} unit{selectedRequest.units_required !== 1 ? 's' : ''} still required
                </Text>
              </View>
            )}

            <Text style={styles.label}>Select Accepted Donor</Text>
            {selectedRequest?.accepted_donors?.map((donor: any) => (
              <TouchableOpacity
                key={donor.donor_id}
                style={[
                  styles.donorOption,
                  selectedDonorId === donor.donor_id && styles.donorOptionSelected
                ]}
                onPress={() => setSelectedDonorId(donor.donor_id)}
              >
                <Text style={[
                  styles.donorOptionText,
                  selectedDonorId === donor.donor_id && styles.donorOptionTextSelected
                ]}>
                  {donor.donor_name} ({donor.blood_group})
                </Text>
              </TouchableOpacity>
            ))}

            <Text style={[styles.label, { marginTop: 15 }]}>Units Provided</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 1"
              keyboardType="number-pad"
              value={units}
              onChangeText={setUnits}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submitDonation} style={styles.confirmBtn} disabled={submitting}>
                {submitting ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.confirmText}>Confirm</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  centered: { flex: 1, justifyContent: 'center' },
  list: { padding: 20 },
  empty: { textAlign: 'center', marginTop: 50, fontFamily: Poppins.medium, color: Colors.textMuted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 24, width: '100%', maxWidth: 340 },
  modalTitle: { fontFamily: Poppins.bold, fontSize: 20, color: Colors.secondary, marginBottom: 5, textAlign: 'center' },
  modalSub: { fontFamily: Poppins.regular, fontSize: 14, color: Colors.textSecondary, marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 14, marginBottom: 15, fontFamily: Poppins.regular },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 10 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  confirmBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center' },
  cancelText: { fontFamily: Poppins.medium, color: Colors.textSecondary },
  confirmText: { fontFamily: Poppins.bold, color: '#fff' },
  unitsBadge: { backgroundColor: '#FEF2F2', padding: 8, borderRadius: 10, alignSelf: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#FEE2E2' },
  unitsBadgeText: { fontFamily: Poppins.bold, color: '#E11D48', fontSize: 13 },
  label: { fontFamily: Poppins.bold, fontSize: 11, color: Colors.textMuted, textTransform: 'uppercase', marginBottom: 8 },
  donorOption: { padding: 12, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: 12, marginBottom: 8 },
  donorOptionSelected: { backgroundColor: '#FFFBEB', borderColor: '#F59E0B' },
  donorOptionText: { fontFamily: Poppins.medium, fontSize: 14, color: Colors.text },
  donorOptionTextSelected: { fontFamily: Poppins.bold, color: '#D97706' },
});