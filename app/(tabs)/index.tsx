import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  SafeAreaView 
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { Poppins } from '../../constants/Typography';
import { MaterialIcons, FontAwesome5, Ionicons, Feather } from '@expo/vector-icons';
import api from '../../services/api';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';

export default function HospitalDashboard() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState({
    activeRequests: 0,
    inventoryCount: 0,
    hospitalName: 'Hospital Portal'
  });

  const fetchDashboardData = useCallback(async () => {
    try {
      // Fetch profile for the name
      const profileRes = await api.get('/hospital/profile');
      
      // Fetch requests to count active ones
      const requestsRes = await api.get('/hospital/my-requests');
      const activeCount = requestsRes.data.filter((r: any) => r.status !== 'COMPLETED').length;

      // Fetch inventory to see total stock
      const inventoryRes = await api.get('/hospital/inventory');
      const totalUnits = inventoryRes.data.reduce((acc: number, curr: any) => acc + curr.units_available, 0);

      setSummary({
        hospitalName: profileRes.data.hospital_name,
        activeRequests: activeCount,
        inventoryCount: totalUnits
      });
    } catch (error) {
      console.error(error);
      Toast.show({
        type: 'error',
        text1: 'Sync Error',
        text2: 'Could not update dashboard stats.'
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.hospitalName}>{summary.hospitalName}</Text>
        </View>

        {/* Emergency Broadcast Quick Action */}
        <TouchableOpacity 
          style={styles.broadcastCard}
          onPress={() => router.push('/(tabs)/requests/create')}
        >
          <View style={styles.iconCircle}>
            <MaterialIcons name="campaign" size={30} color={Colors.white} />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Emergency Broadcast</Text>
            <Text style={styles.cardSub}>Alert nearby donors immediately</Text>
          </View>
          <Feather name="arrow-right" size={20} color={Colors.white} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Current Status</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <View style={[styles.statIcon, { backgroundColor: '#FFF1F2' }]}>
              <FontAwesome5 name="broadcast-tower" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.statValue}>{summary.activeRequests}</Text>
            <Text style={styles.statLabel}>Active Requests</Text>
          </View>

          <View style={styles.statBox}>
            <View style={[styles.statIcon, { backgroundColor: '#F0F9FF' }]}>
              <MaterialIcons name="inventory" size={20} color="#0369a1" />
            </View>
            <Text style={styles.statValue}>{summary.inventoryCount}</Text>
            <Text style={styles.statLabel}>Total Units</Text>
          </View>
        </View>

        {/* Shortcut Menu */}
        <View style={styles.menuGrid}>
           <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/inventory')}>
              <Ionicons name="flask-outline" size={24} color={Colors.secondary} />
              <Text style={styles.menuText}>Manage Stock</Text>
           </TouchableOpacity>
           
           <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/history')}>
              <MaterialIcons name="history" size={24} color={Colors.secondary} />
              <Text style={styles.menuText}>History</Text>
           </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 25, marginTop: 10 },
  greeting: { fontFamily: Poppins.regular, fontSize: 14, color: Colors.textSecondary },
  hospitalName: { fontFamily: Poppins.bold, fontSize: 24, color: Colors.secondary },
  broadcastCard: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  iconCircle: { width: 54, height: 54, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  cardText: { flex: 1, marginLeft: 15 },
  cardTitle: { fontFamily: Poppins.bold, fontSize: 18, color: Colors.white },
  cardSub: { fontFamily: Poppins.regular, fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  sectionTitle: { fontFamily: Poppins.bold, fontSize: 16, color: Colors.secondary, marginBottom: 15 },
  statsGrid: { flexDirection: 'row', gap: 15, marginBottom: 20 },
  statBox: { flex: 1, backgroundColor: Colors.white, padding: 20, borderRadius: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  statIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statValue: { fontFamily: Poppins.bold, fontSize: 22, color: Colors.secondary },
  statLabel: { fontFamily: Poppins.medium, fontSize: 12, color: Colors.textMuted },
  menuGrid: { flexDirection: 'row', gap: 15 },
  menuItem: { flex: 1, backgroundColor: Colors.white, padding: 20, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  menuText: { fontFamily: Poppins.medium, fontSize: 12, color: Colors.secondary, marginTop: 8 }
});