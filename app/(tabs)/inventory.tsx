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
import { Plus, Search, Package, MapPin, Filter } from 'lucide-react-native';
import { PartInventory } from '@/types/lego';
import { storageService } from '@/services/storage';

export default function InventoryScreen() {
  const [inventory, setInventory] = useState<PartInventory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const parts = await storageService.getPartInventory();
      setInventory(parts);
    } catch (error) {
      console.error('Error loading inventory:', error);
    }
  };

  const addNewPart = () => {
    Alert.alert(
      'Add Parts',
      'Choose how to add parts to your inventory',
      [
        { text: 'Scan/Photo Recognition', onPress: () => console.log('Photo scan') },
        { text: 'Search Rebrickable', onPress: () => console.log('Search parts') },
        { text: 'Manual Entry', onPress: () => console.log('Manual entry') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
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

  const filteredInventory = inventory.filter(part => {
    const matchesSearch = part.part_num.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         part.storage_location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLocation = !locationFilter || 
                           part.storage_location.toLowerCase().includes(locationFilter.toLowerCase());
    return matchesSearch && matchesLocation;
  });

  // Group parts by storage location for better organization
  const groupedInventory = filteredInventory.reduce((groups, part) => {
    const location = part.storage_location;
    if (!groups[location]) {
      groups[location] = [];
    }
    groups[location].push(part);
    return groups;
  }, {} as Record<string, PartInventory[]>);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Parts Inventory</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.filterButton} 
            onPress={() => setShowFilters(!showFilters)}
          >
            <Filter size={20} color="#6b7280" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.addButton} onPress={addNewPart}>
            <Plus size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search parts or locations..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {showFilters && (
        <View style={styles.filtersContainer}>
          <TextInput
            style={styles.filterInput}
            placeholder="Filter by location..."
            value={locationFilter}
            onChangeText={setLocationFilter}
          />
        </View>
      )}

      <ScrollView style={styles.inventoryList}>
        {Object.keys(groupedInventory).length === 0 ? (
          <View style={styles.emptyState}>
            <Package size={64} color="#9ca3af" />
            <Text style={styles.emptyStateText}>No parts in inventory</Text>
            <Text style={styles.emptyStateSubtext}>
              Start adding parts to track your LEGO collection
            </Text>
          </View>
        ) : (
          Object.entries(groupedInventory).map(([location, parts]) => (
            <View key={location} style={styles.locationGroup}>
              <View style={styles.locationHeader}>
                <MapPin size={16} color="#6b7280" />
                <Text style={styles.locationTitle}>{location}</Text>
                <Text style={styles.locationCount}>({parts.length} parts)</Text>
              </View>
              
              {parts.map(part => (
                <TouchableOpacity key={part.id} style={styles.partCard}>
                  <View style={styles.partHeader}>
                    <View style={styles.partInfo}>
                      <Text style={styles.partNumber}>{part.part_num}</Text>
                      <View style={styles.partDetails}>
                        <View style={[
                          styles.colorIndicator,
                          { backgroundColor: `#${part.color_id.toString(16).padStart(6, '0')}` }
                        ]} />
                        <Text style={styles.quantityText}>Qty: {part.quantity}</Text>
                      </View>
                    </View>
                    <View style={styles.conditionContainer}>
                      <View style={[
                        styles.conditionBadge,
                        { backgroundColor: getConditionColor(part.condition) }
                      ]}>
                        <Text style={styles.conditionText}>{part.condition}</Text>
                      </View>
                    </View>
                  </View>
                  
                  {part.notes && (
                    <Text style={styles.partNotes}>{part.notes}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{inventory.length}</Text>
          <Text style={styles.statLabel}>Total Parts</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {inventory.reduce((sum, part) => sum + part.quantity, 0)}
          </Text>
          <Text style={styles.statLabel}>Total Pieces</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{Object.keys(groupedInventory).length}</Text>
          <Text style={styles.statLabel}>Locations</Text>
        </View>
      </View>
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
    backgroundColor: '#14b8a6',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#14b8a6',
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
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginRight: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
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
  filtersContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterInput: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    fontSize: 14,
  },
  inventoryList: {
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
  },
  locationGroup: {
    marginVertical: 8,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    marginBottom: 8,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  locationCount: {
    fontSize: 12,
    color: '#6b7280',
  },
  partCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    marginLeft: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  partHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  partInfo: {
    flex: 1,
  },
  partNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  partDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  quantityText: {
    fontSize: 12,
    color: '#6b7280',
  },
  conditionContainer: {
    alignItems: 'flex-end',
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
  partNotes: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
    fontStyle: 'italic',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
});