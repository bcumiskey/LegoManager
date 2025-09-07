import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Image,
} from 'react-native';
import { Plus, Heart, Star, DollarSign, Trash2, Filter } from 'lucide-react-native';
import { WishlistItem, LegoSet, LegoMoc } from '@/types/lego';
import { storageService } from '@/services/storage';
import SearchModal from '@/components/SearchModal';

export default function WishlistScreen() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchType, setSearchType] = useState<'sets' | 'mocs'>('sets');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const items = await storageService.getWishlist();
      setWishlistItems(items);
    } catch (error) {
      console.error('Error loading wishlist:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWishlist();
    setRefreshing(false);
  };

  const handleAddItem = async (selectedItem: LegoSet | LegoMoc) => {
    const isSet = 'set_num' in selectedItem;
    const newWishlistItem: WishlistItem = {
      id: Date.now().toString(),
      type: isSet ? 'SET' : 'MOC',
      item_num: isSet ? selectedItem.set_num : selectedItem.moc_num,
      item_data: selectedItem,
      priority: 'MEDIUM',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await storageService.saveWishlistItem(newWishlistItem);
    setShowSearchModal(false);
    loadWishlist();
  };

  const handleDeleteItem = (item: WishlistItem) => {
    Alert.alert(
      'Remove from Wishlist',
      `Remove "${item.item_data.name}" from your wishlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await storageService.deleteWishlistItem(item.id);
            loadWishlist();
          }
        }
      ]
    );
  };

  const showAddOptions = () => {
    Alert.alert(
      'Add to Wishlist',
      'What would you like to add?',
      [
        { text: 'LEGO Set', onPress: () => { setSearchType('sets'); setShowSearchModal(true); } },
        { text: 'MOC', onPress: () => { setSearchType('mocs'); setShowSearchModal(true); } },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const filteredItems = wishlistItems.filter(item => {
    const matchesSearch = item.item_data.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.item_num.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = filterPriority === 'ALL' || item.priority === filterPriority;
    const matchesType = filterType === 'ALL' || item.type === filterType;
    return matchesSearch && matchesPriority && matchesType;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return '#ef4444';
      case 'MEDIUM': return '#f59e0b';
      case 'LOW': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getPriorityIcon = (priority: string) => {
    const color = getPriorityColor(priority);
    switch (priority) {
      case 'HIGH': return <Star size={16} color={color} fill={color} />;
      case 'MEDIUM': return <Star size={16} color={color} />;
      case 'LOW': return <Heart size={16} color={color} />;
      default: return <Heart size={16} color={color} />;
    }
  };

  const totalEstimatedCost = filteredItems.reduce((sum, item) => {
    return sum + (item.max_price || 0);
  }, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Wishlist</Text>
          <Text style={styles.subtitle}>
            {filteredItems.length} items • ${totalEstimatedCost.toFixed(0)} estimated
          </Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={showAddOptions}>
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search wishlist..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.filterButton}>
          <Filter size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.filterRow}
          contentContainerStyle={styles.filterContent}
        >
          <Text style={styles.filterLabel}>Priority:</Text>
          {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(priority => (
            <TouchableOpacity
              key={priority}
              style={[
                styles.filterChip,
                filterPriority === priority && styles.filterChipActive
              ]}
              onPress={() => setFilterPriority(priority)}
            >
              <Text style={[
                styles.filterChipText,
                filterPriority === priority && styles.filterChipTextActive
              ]}>
                {priority}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.filterRow}
          contentContainerStyle={styles.filterContent}
        >
          <Text style={styles.filterLabel}>Type:</Text>
          {['ALL', 'SET', 'MOC'].map(type => (
            <TouchableOpacity
              key={type}
              style={[
                styles.filterChip,
                filterType === type && styles.filterChipActive
              ]}
              onPress={() => setFilterType(type)}
            >
              <Text style={[
                styles.filterChipText,
                filterType === type && styles.filterChipTextActive
              ]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        style={styles.itemsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Heart size={64} color="#9ca3af" />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'No matching items found' : 'Your wishlist is empty'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search or filters' : 'Tap the + button to add items you want'}
            </Text>
          </View>
        ) : (
          filteredItems.map(item => {
            const isSet = item.type === 'SET';
            const imageUrl = isSet 
              ? (item.item_data as LegoSet).set_img_url 
              : (item.item_data as LegoMoc).moc_img_url;
            const subtitle = isSet 
              ? `${(item.item_data as LegoSet).year} • ${item.item_data.num_parts} parts`
              : `by ${(item.item_data as LegoMoc).designer_name} • ${item.item_data.num_parts} parts`;

            return (
              <TouchableOpacity key={item.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemImageContainer}>
                    {imageUrl ? (
                      <Image source={{ uri: imageUrl }} style={styles.itemImage} />
                    ) : (
                      <View style={styles.placeholderImage}>
                        <Text style={styles.placeholderText}>{item.item_num}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={2}>{item.item_data.name}</Text>
                    <Text style={styles.itemSubtitle}>{subtitle}</Text>
                    <Text style={styles.itemNumber}>{item.item_num}</Text>
                  </View>
                  <View style={styles.itemActions}>
                    <View style={styles.priorityContainer}>
                      {getPriorityIcon(item.priority)}
                      <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>
                        {item.priority}
                      </Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => handleDeleteItem(item)}
                    >
                      <Trash2 size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>

                {item.max_price && (
                  <View style={styles.priceContainer}>
                    <DollarSign size={16} color="#10b981" />
                    <Text style={styles.priceText}>Max price: ${item.max_price.toFixed(2)}</Text>
                  </View>
                )}

                {item.notes && (
                  <View style={styles.notesContainer}>
                    <Text style={styles.notesText} numberOfLines={2}>{item.notes}</Text>
                  </View>
                )}

                <View style={styles.itemFooter}>
                  <Text style={styles.addedDate}>
                    Added {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                  <View style={styles.typeBadge}>
                    <Text style={styles.typeText}>{item.type}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <SearchModal
        visible={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        onSelect={handleAddItem}
        type={searchType}
        title={`Add ${searchType === 'sets' ? 'Set' : 'MOC'} to Wishlist`}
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
    backgroundColor: '#ef4444',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#ef4444',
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
  filtersContainer: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 12,
  },
  filterRow: {
    marginBottom: 8,
  },
  filterContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginRight: 12,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
  },
  filterChipText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  itemsList: {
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
  itemCard: {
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
  itemHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  itemImageContainer: {
    width: 60,
    height: 60,
    marginRight: 16,
  },
  itemImage: {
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
  placeholderText: {
    fontSize: 10,
    color: '#6b7280',
    textAlign: 'center',
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  itemNumber: {
    fontSize: 12,
    color: '#9ca3af',
  },
  itemActions: {
    alignItems: 'flex-end',
  },
  priorityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  deleteButton: {
    padding: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '500',
    marginLeft: 4,
  },
  notesContainer: {
    marginBottom: 8,
  },
  notesText: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  addedDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  typeBadge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6b7280',
  },
});