import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../constants/Colors';
import { Poppins } from '../constants/Typography';
import { Feather } from '@expo/vector-icons';

interface Props {
  bloodGroup: string;
  units: number;
  onUpdate: (group: string, delta: number) => void;
}

export const InventoryItem = ({ bloodGroup, units, onUpdate }: Props) => {
  return (
    <View style={styles.card}>
      <View style={styles.groupBadge}>
        <Text style={styles.groupText}>{bloodGroup}</Text>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.unitLabel}>Available Units</Text>
        <Text style={styles.unitValue}>{units}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity 
          style={[styles.btn, styles.btnMinus]} 
          onPress={() => onUpdate(bloodGroup, -1)}
        >
          <Feather name="minus" size={20} color={Colors.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.btn, styles.btnPlus]} 
          onPress={() => onUpdate(bloodGroup, 1)}
        >
          <Feather name="plus" size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 18,
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  groupBadge: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupText: { fontFamily: Poppins.bold, fontSize: 18, color: Colors.primary },
  content: { flex: 1, marginLeft: 15 },
  unitLabel: { fontFamily: Poppins.regular, fontSize: 10, color: Colors.textSecondary, textTransform: 'uppercase' },
  unitValue: { fontFamily: Poppins.bold, fontSize: 22, color: Colors.secondary },
  controls: { flexDirection: 'row', gap: 10 },
  btn: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  btnPlus: { backgroundColor: Colors.primary },
  btnMinus: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.primary },
});