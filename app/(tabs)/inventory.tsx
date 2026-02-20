import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  RefreshControl,
  SafeAreaView 
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { Poppins } from '../../constants/Typography';
import { InventoryItem } from '../../components/InventoryItem';
import api from '../../services/api';
import Toast from 'react-native-toast-message';

export default function InventoryScreen() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchInventory = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const res = await api.get('/hospital/inventory');
      setInventory(res.data);
    } catch (e) {
      console.error(e);
      Toast.show({
        type: 'error',
        text1: 'Sync Error',
        text2: 'Failed to fetch blood inventory'
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleUpdateStock = async (bloodGroup: string, delta: number) => {
    try {
      // Optimistic Update: Update UI immediately for better UX
      setInventory(prev => prev.map(item => 
        item.blood_group === bloodGroup 
          ? { ...item, units_available: Math.max(0, item.units_available + delta) }
          : item
      ));

      // API Call to patch backend
      await api.patch('/hospital/inventory/update', {
        bloodGroup,
        units: delta // This sends +1 or -1 as expected by your controller
      });

      Toast.show({
        type: 'success',
        text1: 'Stock Updated',
        text2: `${bloodGroup} inventory modified successfully.`
      });
    } catch (e) {
      // Revert if API fails
      fetchInventory(true);
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: 'Server could not process the stock change.'
      });
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchInventory(true);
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
      <FlatList
        data={inventory}
        keyExtractor={(item) => item.blood_group}
        renderItem={({ item }) => (
          <InventoryItem 
            bloodGroup={item.blood_group} 
            units={item.units_available} 
            onUpdate={handleUpdateStock} 
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Blood Bank Inventory</Text>
            <Text style={styles.subtitle}>
              Monitor and adjust available units in real-time
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No inventory records found.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.white },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 20, paddingBottom: 100 },
  header: { marginBottom: 20 },
  title: { fontFamily: Poppins.bold, fontSize: 24, color: Colors.secondary },
  subtitle: { fontFamily: Poppins.regular, fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  empty: { marginTop: 50, alignItems: 'center' },
  emptyText: { fontFamily: Poppins.medium, color: Colors.textMuted }
});