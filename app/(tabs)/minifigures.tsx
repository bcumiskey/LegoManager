import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Image,
  Alert,
} from 'react-native';
import { Plus, User, MapPin, Trash2, Filter, Camera } from 'lucide-react-native';
import { CollectionMinifigure, LegoMinifigure } from '@/types/lego';
import { storageService } from '@/services/storage';
import SearchModal from '@/components/SearchModal';
import ValueDisplay from '@/components/ValueDisplay';

export default function MinifiguresScreen() {
  const [minifigures, setMinifigures] = useState<CollectionMinifigure[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMinifigures();
  }, []);

  const loadMinifigures = async () => {
    try {
      const minifigs = await storageService.getCollectionMinifigures();
      setMinifigures(minifigs);
    } catch (error) {
      console.error('Error loading minifigures:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMinifigures();
    setRefreshing(false);
  };

  const handleAddMinifigure = async (selectedMinifig: LegoMinifigure) => {
    const newCollectionMinifigure: CollectionMinifigure = {
      id: Date.now().toString(),
      fig_num: selectedMinifig.fig_num,
      minifig_data: selectedMinifig,
      status: 'COMPLETE',
      completeness_percentage: 100,
      condition: 'GOOD',
      source: 'REBRICKABLE',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await storageService.saveCollectionMinifigure(newCollectionMinifigure);
    setShowSearchModal(false);
    loadMinifigures();
  };

  const handleDeleteMinifigure = (minifig: CollectionMinifigure) => {
    Alert.alert(
      'Delete Minifigure',
      `Remove "${minifig.minifig_data.name}" from your collection?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await storageService.deleteCollectionMinifigure(minifig.id);
            loadMinifigures();
          }
        }
      ]
    );
  };

  const filteredMinifigures = minifigures.filter(minifig => {
    const matchesSearch = minifig.minifig_data.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         minifig.fig_num.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'ALL' || minifig.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETE': return '#10b981';
      case 'INCOMPLETE': return '#f59e0b';
      case 'PARTS_ONLY': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'NEW': return '#10b981';
      case 'EXCELLENT': return '#3b82f6';
      case 'GOOD': return '#8b5cf6';
      case 'FAIR': return '#f59e0b';
      case 'POOR': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Minifigures</Text>
          <Text style={styles.subtitle}>{minifigures.length} figures</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowSearchModal(true)}>
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search minifigures..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.filterButton}>
          <Filter size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {['ALL', 'COMPLETE', 'INCOMPLETE', 'PARTS_ONLY'].map(status => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterChip,
              filterStatus === status && styles.filterChipActive
            ]}
            onPress={() => setFilterStatus(status)}
          >
            <Text style={[
              styles.filterChipText,
              filterStatus === status && styles.filterChipTextActive
            ]}>
              {status === 'ALL' ? 'All' : formatStatus(status)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView 
        style={styles.minifiguresList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredMinifigures.length === 0 ? (
          <View style={styles.emptyState}>
            <User size={64} color="#9ca3af" />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'No matching minifigures found' : 'No minifigures in your collection yet'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Tap the + button to add your first minifigure'}
            </Text>
          </View>
        ) : (
          filteredMinifigures.map(minifig => (
            <TouchableOpacity key={minifig.id} style={styles.minifigCard}>
              <View style={styles.cardHeader}>
                <View style={styles.imageContainer}>
                  {minifig.minifig_data.fig_img_url ? (
                    <Image 
                      source={{ uri: minifig.minifig_data.fig_img_url }} 
                      style={styles.minifigImage} 
                    />
                  ) : (
                    <View style={styles.placeholderImage}>
                      <User size={24} color="#9ca3af" />
                    </View>
                  )}
                </View>
                
                <View style={styles.minifigInfo}>
                  <Text style={styles.minifigName} numberOfLines={2}>
                    {minifig.minifig_data.name}
                  </Text>
                  <Text style={styles.minifigNumber}>{minifig.fig_num}</Text>
                  {minifig.minifig_data.set_name && (
                    <Text style={styles.setInfo} numberOfLines={1}>
                      From: {minifig.minifig_data.set_name}
                    </Text>
                  )}
                  <Text style={styles.partsCount}>
                    {minifig.minifig_data.num_parts} parts
                  </Text>
                </View>

                <View style={styles.statusContainer}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(minifig.status) }
                  ]}>
                    <Text style={styles.statusText}>{formatStatus(minifig.status)}</Text>
                  </View>
                  <View style={[
                    styles.conditionBadge,
                    { backgroundColor: getConditionColor(minifig.condition) }
                  ]}>
                    <Text style={styles.conditionText}>{minifig.condition}</Text>
                  </View>
                </View>
              </View>

              {minifig.storage_location && (
                <View style={styles.locationContainer}>
                  <MapPin size={14} color="#6b7280" />
                  <Text style={styles.locationText}>{minifig.storage_location}</Text>
                </View>
              )}

              <View style={styles.cardFooter}>
                <View style={styles.imageIndicator}>
                  {minifig.images && minifig.images.length > 0 && (
                    <>
                      <Camera size={12} color="#6b7280" />
                      <Text style={styles.imageCount}>{minifig.images.length}</Text>
                    </>
                  )}
                </View>
                
                <View style={styles.footerActions}>
                  <ValueDisplay
                    currentValue={minifig.current_value}
                    purchasePrice={minifig.purchase_price}
                    size="small"
                  />
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDeleteMinifigure(minifig)}
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>

              {minifig.notes && (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesText} numberOfLines={2}>{minifig.notes}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onSelect={handleAddMinifigure}
        type="minifigs"
        title="Add Minifigure to Collection"
      />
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
    backgroundColor: '#f59e0b',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#f59e0b',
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
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
    fontWeight: '500',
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
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  filterButton: {
    marginLeft: 12,
    padding: 8,
  },
  filterContainer: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
  },
  filterChipText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  minifiguresList: {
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
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  minifigCard: {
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
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  imageContainer: {
    width: 60,
    height: 60,
    marginRight: 16,
  },
  minifigImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  minifigInfo: {
    flex: 1,
    marginRight: 12,
  },
  minifigName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  minifigNumber: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '500',
    marginBottom: 2,
  },
  setInfo: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  partsCount: {
    fontSize: 12,
    color: '#9ca3af',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  conditionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  conditionText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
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
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    marginLeft: 12,
    padding: 4,
  },
  notesContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  notesText: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
  },
});