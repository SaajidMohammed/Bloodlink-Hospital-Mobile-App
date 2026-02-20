import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  ActivityIndicator, 
  RefreshControl,
  SafeAreaView 
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { Poppins } from '../../constants/Typography';
import { HistoryCard } from '../../components/HistoryCard';
import api from '../../services/api';
import Toast from 'react-native-toast-message';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      // Matches your backend: router.get('/donation-history', getDonationHistory)
      const res = await api.get('/hospital/donation-history');
      setHistory(res.data);
    } catch (e) {
      console.error(e);
      Toast.show({
        type: 'error',
        text1: 'Sync Error',
        text2: 'Could not load donation logs.'
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory(true);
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
        data={history}
        keyExtractor={(item: any, index) => item.id?.toString() || index.toString()}
        renderItem={({ item }) => <HistoryCard item={item} />}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintColor={Colors.primary} 
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Donation History</Text>
            <Text style={styles.subtitle}>A complete log of successful blood contributions</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={60} color={Colors.border} />
            <Text style={styles.emptyText}>No donation records yet.</Text>
            <Text style={styles.emptySub}>When a donor fulfills a request, it will appear here.</Text>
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
  header: { marginBottom: 25 },
  title: { fontFamily: 'Poppins-Bold', fontSize: 24, color: Colors.secondary },
  subtitle: { fontFamily: 'Poppins-Regular', fontSize: 13, color: Colors.textSecondary },
  emptyContainer: { alignItems: 'center', marginTop: 60, paddingHorizontal: 40 },
  emptyText: { fontFamily: 'Poppins-Bold', fontSize: 18, color: Colors.textMuted, marginTop: 15 },
  emptySub: { fontFamily: 'Poppins-Regular', fontSize: 13, color: Colors.textMuted, textAlign: 'center', marginTop: 8 },
});