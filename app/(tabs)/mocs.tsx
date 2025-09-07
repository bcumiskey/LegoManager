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
} from 'react-native';
import { Plus, Target, User, Wrench, CircleCheck as CheckCircle, Clock, CircleAlert as AlertCircle } from 'lucide-react-native';
import { CollectionMoc, LegoMoc } from '@/types/lego';
import { storageService } from '@/services/storage';
import SearchModal from '@/components/SearchModal';

export default function MocsScreen() {
  const [collectionMocs, setCollectionMocs] = useState<CollectionMoc[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCollectionMocs();
  }, []);

  const loadCollectionMocs = async () => {
    try {
      const mocs = await storageService.getCollectionMocs();
      setCollectionMocs(mocs);
    } catch (error) {
      console.error('Error loading collection MOCs:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCollectionMocs();
    setRefreshing(false);
  };

  const handleAddMoc = async (selectedMoc: LegoMoc) => {
    const newCollectionMoc: CollectionMoc = {
      id: Date.now().toString(),
      moc_num: selectedMoc.moc_num,
      moc_data: selectedMoc,
      status: 'PLANNED',
      completion_percentage: 0,
      parts_owned: 0,
      parts_needed: selectedMoc.num_parts,
      estimated_cost: 0,
      priority: 'MEDIUM',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await storageService.saveCollectionMoc(newCollectionMoc);
    setShowSearchModal(false);
    loadCollectionMocs();
  };

  const filteredMocs = collectionMocs.filter(moc => {
    const matchesSearch = moc.moc_data.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         moc.moc_num.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         moc.moc_data.designer_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'ALL' || moc.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLANNED': return '#6b7280';
      case 'IN_PROGRESS': return '#f59e0b';
      case 'COMPLETED': return '#10b981';
      case 'ON_HOLD': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PLANNED':
        return <Target size={16} color={getStatusColor(status)} />;
      case 'IN_PROGRESS':
        return <Wrench size={16} color={getStatusColor(status)} />;
      case 'COMPLETED':
        return <CheckCircle size={16} color={getStatusColor(status)} />;
      case 'ON_HOLD':
        return <AlertCircle size={16} color={getStatusColor(status)} />;
      default:
        return <Clock size={16} color={getStatusColor(status)} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return '#ef4444';
      case 'MEDIUM': return '#f59e0b';
      case 'LOW': return '#10b981';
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
          <Text style={styles.title}>My MOCs</Text>
          <Text style={styles.subtitle}>{collectionMocs.length} projects</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowSearchModal(true)}>
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search MOCs..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {['ALL', 'PLANNED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD'].map(status => (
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
        style={styles.mocsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredMocs.length === 0 ? (
          <View style={styles.emptyState}>
            <Target size={64} color="#9ca3af" />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'No matching MOCs found' : 'No MOCs in your collection yet'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Tap the + button to add your first MOC project'}
            </Text>
          </View>
        ) : (
          filteredMocs.map(moc => (
            <TouchableOpacity key={moc.id} style={styles.mocCard}>
              <View style={styles.mocCardHeader}>
                <View style={styles.mocImageContainer}>
                  {moc.moc_data.moc_img_url ? (
                    <Image source={{ uri: moc.moc_data.moc_img_url }} style={styles.mocImage} />
                  ) : (
                    <View style={styles.placeholderImage}>
                      <Target size={24} color="#9ca3af" />
                    </View>
                  )}
                </View>
                <View style={styles.mocInfo}>
                  <Text style={styles.mocName} numberOfLines={2}>{moc.moc_data.name}</Text>
                  <View style={styles.designerContainer}>
                    <User size={12} color="#6b7280" />
                    <Text style={styles.designerName}>{moc.moc_data.designer_name}</Text>
                  </View>
                  <Text style={styles.mocNumber}>{moc.moc_num} • {moc.moc_data.num_parts} parts</Text>
                </View>
                <View style={styles.statusPriorityContainer}>
                  <View style={styles.statusContainer}>
                    {getStatusIcon(moc.status)}
                    <Text style={[styles.statusText, { color: getStatusColor(moc.status) }]}>
                      {formatStatus(moc.status)}
                    </Text>
                  </View>
                  <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(moc.priority) }]}>
                    <Text style={styles.priorityText}>{moc.priority}</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.mocCardBody}>
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { 
                          width: `${moc.completion_percentage}%`,
                          backgroundColor: getStatusColor(moc.status)
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {moc.completion_percentage}% Complete
                  </Text>
                </View>

                <View style={styles.partsContainer}>
                  <View style={styles.partsRow}>
                    <Text style={styles.partsLabel}>Parts Owned:</Text>
                    <Text style={styles.partsValue}>{moc.parts_owned}</Text>
                  </View>
                  <View style={styles.partsRow}>
                    <Text style={styles.partsLabel}>Parts Needed:</Text>
                    <Text style={styles.partsValue}>{moc.parts_needed}</Text>
                  </View>
                  {moc.estimated_cost > 0 && (
                    <View style={styles.partsRow}>
                      <Text style={styles.partsLabel}>Est. Cost:</Text>
                      <Text style={styles.partsValue}>${moc.estimated_cost.toFixed(2)}</Text>
                    </View>
                  )}
                </View>
              </View>

              {moc.notes && (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesText} numberOfLines={2}>{moc.notes}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onSelect={handleAddMoc}
        type="mocs"
        title="Add MOC Project"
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
    backgroundColor: '#8b5cf6',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#8b5cf6',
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
  mocsList: {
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
  mocCard: {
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
  mocCardHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  mocImageContainer: {
    width: 60,
    height: 60,
    marginRight: 16,
  },
  mocImage: {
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
  mocInfo: {
    flex: 1,
    marginRight: 12,
  },
  mocName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  designerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  designerName: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  mocNumber: {
    fontSize: 12,
    color: '#9ca3af',
  },
  statusPriorityContainer: {
    alignItems: 'flex-end',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  mocCardBody: {
    marginBottom: 12,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
  },
  partsContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
  },
  partsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  partsLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  partsValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  notesContainer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  notesText: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
  },
});