import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Colors } from '../constants/Colors';
import { Poppins } from '../constants/Typography';
import { MaterialIcons, Feather } from '@expo/vector-icons';

interface Props {
  request: any;
  onDelete: (id: string) => void;
  onFulfill: (request: any) => void;
  onUpdateDonorStatus: (appointmentId: number, status: string) => void;
}

export const RequestItem = ({ request, onDelete, onFulfill, onUpdateDonorStatus }: Props) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const pendingDonors = request.pending_donors || [];
  const acceptedDonors = request.accepted_donors || [];
  const totalResponded = pendingDonors.length + acceptedDonors.length;

  const handleCall = (phone: string) => {
    if (phone) Linking.openURL(`tel:${phone}`);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.typeRow}>
          <MaterialIcons name="emergency" size={16} color={Colors.primary} />
          <Text style={styles.bloodGroup}>{request.blood_group} Required</Text>
        </View>
        <TouchableOpacity onPress={() => onDelete(request.id)}>
          <Feather name="trash-2" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <Text style={styles.patient}>Patient: {request.patient_name}</Text>
      <Text style={styles.reason}>{request.reason}</Text>

      <View style={styles.footer}>
        <View>
          <Text style={styles.units}>{request.units_required} Units Left</Text>
          <Text style={styles.status}>{request.status}</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity style={styles.donorsBtn} onPress={() => setIsExpanded(!isExpanded)}>
            <Text style={styles.donorsBtnText}>
              {isExpanded ? 'Hide' : `Donors (${totalResponded})`}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.fulfillBtn} onPress={() => onFulfill(request)}>
            <Text style={styles.fulfillText}>Donated?</Text>
          </TouchableOpacity>
        </View>
      </View>

      {isExpanded && (
        <View style={styles.expandedSection}>
          {pendingDonors.length > 0 && (
            <View style={styles.donorGroup}>
              <Text style={styles.groupTitle}>Pending Approval</Text>
              {pendingDonors.map((donor: any) => (
                <View key={donor.appointment_id} style={styles.donorCard}>
                  <View style={styles.donorInfoRow}>
                    <View style={styles.bloodBadge}><Text style={styles.bloodBadgeText}>{donor.blood_group}</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.donorName}>{donor.donor_name}</Text>
                      <Text style={styles.donorPhone}>{donor.phone || 'No phone'}</Text>
                    </View>
                  </View>
                  <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.callBtn} onPress={() => handleCall(donor.phone)}>
                      <MaterialIcons name="call" size={14} color={Colors.white} />
                      <Text style={styles.actionText}>Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.acceptBtn} onPress={() => onUpdateDonorStatus(donor.appointment_id, 'ACCEPTED')}>
                      <MaterialIcons name="check" size={14} color={Colors.white} />
                      <Text style={styles.actionText}>Accept</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.declineBtn} onPress={() => onUpdateDonorStatus(donor.appointment_id, 'NOSHOW')}>
                      <MaterialIcons name="close" size={14} color={Colors.white} />
                      <Text style={styles.actionText}>No Show</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          {acceptedDonors.length > 0 && (
            <View style={styles.donorGroup}>
              <Text style={styles.groupTitle}>Accepted Donors</Text>
              {acceptedDonors.map((donor: any) => (
                <View key={donor.appointment_id} style={styles.acceptedDonorCard}>
                  <View style={styles.bloodBadge}><Text style={styles.bloodBadgeText}>{donor.blood_group}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.donorName}>{donor.donor_name}</Text>
                    <Text style={styles.donorPhone}>{donor.phone || 'No phone'}</Text>
                  </View>
                  <TouchableOpacity style={styles.callBtnOutline} onPress={() => handleCall(donor.phone)}>
                    <MaterialIcons name="call" size={16} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {totalResponded === 0 && (
            <Text style={styles.noDonorsText}>No donors have responded yet.</Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.white, padding: 18, borderRadius: 20, marginBottom: 15, elevation: 3 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bloodGroup: { fontFamily: Poppins.bold, fontSize: 16, color: Colors.secondary },
  patient: { fontFamily: Poppins.medium, fontSize: 14, color: Colors.text, marginTop: 10 },
  reason: { fontFamily: Poppins.regular, fontSize: 12, color: Colors.textSecondary, marginBottom: 15 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 12 },
  units: { fontFamily: Poppins.bold, fontSize: 14, color: Colors.primary },
  status: { fontFamily: Poppins.regular, fontSize: 10, color: Colors.textMuted, textTransform: 'uppercase' },
  fulfillBtn: { backgroundColor: Colors.secondary, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10, justifyContent: 'center' },
  fulfillText: { color: Colors.white, fontFamily: Poppins.bold, fontSize: 13 },
  donorsBtn: { backgroundColor: Colors.primary + '15', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, justifyContent: 'center' },
  donorsBtnText: { color: Colors.primary, fontFamily: Poppins.bold, fontSize: 13 },
  expandedSection: { marginTop: 15, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 15 },
  donorGroup: { marginBottom: 15 },
  groupTitle: { fontFamily: Poppins.bold, fontSize: 12, color: Colors.textMuted, textTransform: 'uppercase', marginBottom: 10 },
  donorCard: { backgroundColor: '#FFFBEB', padding: 12, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#FEF3C7' },
  donorInfoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  bloodBadge: { backgroundColor: Colors.white, width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  bloodBadgeText: { fontFamily: Poppins.bold, color: Colors.secondary, fontSize: 13 },
  donorName: { fontFamily: Poppins.bold, fontSize: 14, color: Colors.text },
  donorPhone: { fontFamily: Poppins.regular, fontSize: 12, color: Colors.textSecondary },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  callBtn: { flex: 1, backgroundColor: '#3b82f6', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 8, gap: 4 },
  acceptBtn: { flex: 1, backgroundColor: '#10b981', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 8, gap: 4 },
  declineBtn: { flex: 1, backgroundColor: '#ef4444', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 8, gap: 4 },
  actionText: { color: Colors.white, fontFamily: Poppins.medium, fontSize: 12 },
  acceptedDonorCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', padding: 12, borderRadius: 12, marginBottom: 10, gap: 10, borderWidth: 1, borderColor: '#D1FAE5' },
  callBtnOutline: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#D1FAE5' },
  noDonorsText: { fontFamily: Poppins.medium, fontSize: 13, color: Colors.textSecondary, textAlign: 'center', marginVertical: 10 },
});