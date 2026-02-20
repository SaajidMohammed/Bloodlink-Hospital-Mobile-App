import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/Colors';
import { Poppins } from '../../constants/Typography';
import { MaterialIcons, Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

export default function HospitalProfile() {
  const { signOut } = useAuth();
  const [hospital, setHospital] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/hospital/profile');
        setHospital(res.data);
      } catch (e) {
        Toast.show({
          type: 'error',
          text1: 'Fetch Error',
          text2: 'Could not load profile details.'
        });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out of the portal?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Logout", 
        style: "destructive", 
        onPress: async () => {
          await signOut();
          Toast.show({ type: 'info', text1: 'Logged Out', text2: 'Session closed successfully.' });
        } 
      }
    ]);
  };

  if (loading || !hospital) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Verification Status Header */}
        <View style={[styles.statusBanner, { backgroundColor: hospital.is_verified ? '#ECFDF5' : '#FFF7ED' }]}>
          <MaterialCommunityIcons 
            name={hospital.is_verified ? "check-decagram" : "clock-outline"} 
            size={20} 
            color={hospital.is_verified ? Colors.success : Colors.warning} 
          />
          <Text style={[styles.statusText, { color: hospital.is_verified ? Colors.success : Colors.warning }]}>
            {hospital.is_verified ? "Verified Medical Partner" : "Verification Pending"}
          </Text>
        </View>

        <View style={styles.header}>
          <View style={styles.iconCircle}>
             <MaterialIcons name="local-hospital" size={40} color={Colors.primary} />
          </View>
          <Text style={styles.name}>{hospital.hospital_name}</Text>
          <Text style={styles.city}>{hospital.city}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          
          <View style={styles.infoRow}>
            <Feather name="map-pin" size={18} color={Colors.textSecondary} />
            <Text style={styles.infoText}>{hospital.address}</Text>
          </View>

          <View style={styles.infoRow}>
            <Feather name="phone" size={18} color={Colors.textSecondary} />
            <Text style={styles.infoText}>{hospital.phone}</Text>
          </View>
        </View>

        <View style={styles.menu}>
          <TouchableOpacity style={styles.menuItem} onPress={() => Toast.show({type: 'info', text1: 'Coming Soon', text2: 'Edit feature is under maintenance'})}>
            <Feather name="edit-3" size={20} color={Colors.secondary} />
            <Text style={styles.menuText}>Edit Profile</Text>
            <MaterialIcons name="chevron-right" size={24} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <Feather name="log-out" size={20} color={Colors.error} />
            <Text style={[styles.menuText, { color: Colors.error }]}>Logout Portal</Text>
            <MaterialIcons name="chevron-right" size={24} color={Colors.error} />
          </TouchableOpacity>
        </View>

        <Text style={styles.footerVersion}>BloodLink Hospital v1.0.0 (Stable)</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  statusBanner: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 10, 
    gap: 8,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12
  },
  statusText: { fontFamily: 'Poppins-Bold', fontSize: 13 },
  header: { alignItems: 'center', marginTop: 30, marginBottom: 40 },
  iconCircle: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    backgroundColor: Colors.primaryLight, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: 15
  },
  name: { fontFamily: 'Poppins-Bold', fontSize: 22, color: Colors.secondary, textAlign: 'center' },
  city: { fontFamily: 'Poppins-Medium', fontSize: 14, color: Colors.textSecondary },
  section: { paddingHorizontal: 25, marginBottom: 30 },
  sectionTitle: { fontFamily: 'Poppins-Bold', fontSize: 16, color: Colors.secondary, marginBottom: 15 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  infoText: { fontFamily: 'Poppins-Regular', fontSize: 14, color: Colors.text, flex: 1 },
  menu: { paddingHorizontal: 20 },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 18, 
    backgroundColor: '#F8FAFC', 
    borderRadius: 15, 
    marginBottom: 12 
  },
  menuText: { flex: 1, marginLeft: 15, fontFamily: 'Poppins-SemiBold', fontSize: 15, color: Colors.secondary },
  footerVersion: { textAlign: 'center', marginTop: 40, fontFamily: 'Poppins-Regular', fontSize: 12, color: Colors.textMuted, marginBottom: 20 }
});