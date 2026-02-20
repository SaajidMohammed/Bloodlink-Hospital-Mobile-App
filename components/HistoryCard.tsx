import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';
import { Poppins } from '../constants/Typography';
import { Feather } from '@expo/vector-icons';

export const HistoryCard = ({ item }: { item: any }) => {
  const date = new Date(item.donated_at).toLocaleDateString();

  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Feather name="check-circle" size={20} color={Colors.success} />
      </View>
      <View style={styles.info}>
        <Text style={styles.donorName}>{item.donor_name}</Text>
        <Text style={styles.details}>Donated {item.units_donated} Units • {item.patient_name}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{item.blood_group || '...'}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: Colors.white, borderRadius: 15, marginBottom: 10 },
  iconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, marginLeft: 12 },
  donorName: { fontFamily: Poppins.bold, fontSize: 15, color: Colors.secondary },
  details: { fontFamily: Poppins.regular, fontSize: 12, color: Colors.textSecondary },
  date: { fontFamily: Poppins.regular, fontSize: 10, color: Colors.textMuted, marginTop: 2 },
  badge: { backgroundColor: Colors.primaryLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontFamily: Poppins.bold, fontSize: 12, color: Colors.primary }
});