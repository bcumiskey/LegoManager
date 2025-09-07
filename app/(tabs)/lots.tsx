import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Plus, Search, Package, Target, CircleCheck as CheckCircle, DollarSign, Camera } from 'lucide-react-native';
import { LotProcessing } from '@/types/lego';
import { storageService } from '@/services/storage';
import ValueDisplay from '@/components/ValueDisplay';

export default function LotsScreen() {
  const [lots, setLots] = useState<LotProcessing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadLots();
  }, []);

  const loadLots = async () => {
    try {
      const lotData = await storageService.getLotProcessing();
      setLots(lotData);
    } catch (error) {
      console.error('Error loading lots:', error);
    }
  };

  const createNewLot = () => {
    Alert.prompt(
      'New Lot',
      'Enter a name for this lot (e.g., "Garage Sale Lot #1", "eBay Purchase 2024-01")',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create',
          onPress: async (name) => {
            if (name && name.trim()) {
              const newLot: LotProcessing = {
                id: Date.now().toString(),
                name: name.trim(),
                status: 'SORTING',
                identified_pieces: [],
                potential_sets: [],
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              };
              
              await storageService.saveLotProcessing(newLot);
              loadLots();
            }
          }
        }
      ],
      'plain-text'
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SORTING': return '#f59e0b';
      case 'IDENTIFYING': return '#3b82f6';
      case 'COMPLETED': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SORTING': return <Package size={16} color={getStatusColor(status)} />;
      case 'IDENTIFYING': return <Search size={16} color={getStatusColor(status)} />;
      case 'COMPLETED': return <CheckCircle size={16} color={getStatusColor(status)} />;
      default: return <Package size={16} color={getStatusColor(status)} />;
    }
  };

  const filteredLots = lots.filter(lot =>
    lot.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Lot Processing</Text>
        <TouchableOpacity style={styles.addButton} onPress={createNewLot}>
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search lots..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView style={styles.lotsList}>
        {filteredLots.length === 0 ? (
          <View style={styles.emptyState}>
            <Target size={64} color="#9ca3af" />
            <Text style={styles.emptyStateText}>No lots being processed</Text>
            <Text style={styles.emptyStateSubtext}>
              Create a new lot to start identifying sets from your LEGO hauls
            </Text>
          </View>
        ) : (
          filteredLots.map(lot => (
            <TouchableOpacity key={lot.id} style={styles.lotCard}>
              <View style={styles.lotCardHeader}>
                <View style={styles.lotInfo}>
                  <Text style={styles.lotName}>{lot.name}</Text>
                  <Text style={styles.lotDate}>
                    Created {new Date(lot.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.statusContainer}>
                  {getStatusIcon(lot.status)}
                  <Text style={[styles.statusText, { color: getStatusColor(lot.status) }]}>
                    {lot.status}
                  </Text>
                </View>
              </View>
              
              <View style={styles.lotStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{lot.identified_pieces.length}</Text>
                  <Text style={styles.statLabel}>Pieces Identified</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{lot.potential_sets.length}</Text>
                  <Text style={styles.statLabel}>Potential Sets</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {lot.potential_sets.filter(s => s.confidence_score > 0.7).length}
                  </Text>
                  <Text style={styles.statLabel}>High Confidence</Text>
                </View>
              </View>

              {lot.potential_sets.length > 0 && (
                <View style={styles.topSetsContainer}>
                  <Text style={styles.topSetsTitle}>Top Potential Sets:</Text>
                  {lot.potential_sets
                    .sort((a, b) => b.confidence_score - a.confidence_score)
                    .slice(0, 3)
                    .map((set, index) => (
                      <View key={set.set_num} style={styles.potentialSet}>
                        <Text style={styles.setNum}>{set.set_num}</Text>
                        <View style={styles.confidenceBar}>
                          <View 
                            style={[
                              styles.confidenceProgress,
                              { 
                                width: `${set.confidence_score * 100}%`,
                                backgroundColor: set.confidence_score > 0.7 ? '#10b981' : 
                                                set.confidence_score > 0.4 ? '#f59e0b' : '#ef4444'
                              }
                            ]} 
                          />
                        </View>
                        <Text style={styles.confidenceText}>
                          {Math.round(set.confidence_score * 100)}%
                        </Text>
                      </View>
                    ))}
                </View>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#06b6d4',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
  },
  addButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
  },
  searchInput: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  lotsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  lotCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lotCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  lotInfo: {
    flex: 1,
  },
  lotName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  lotDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  lotStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  topSetsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
  },
  topSetsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  potentialSet: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  setNum: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111827',
    width: 80,
  },
  confidenceBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    marginHorizontal: 8,
  },
  confidenceProgress: {
    height: '100%',
    borderRadius: 2,
  },
  confidenceText: {
    fontSize: 12,
    color: '#6b7280',
    width: 40,
    textAlign: 'right',
  },
  lotCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  imageIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageCount: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
});