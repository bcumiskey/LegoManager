import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native';
import { Plus, ShoppingCart, DollarSign, TrendingUp, Eye, CreditCard as Edit3, Trash2, Send, X } from 'lucide-react-native';
import { MarketplaceListing, SalesMetrics, CollectionSet, CollectionMoc, CollectionMinifigure } from '@/types/lego';
import { storageService } from '@/services/storage';
import { marketplaceService } from '@/services/marketplace';
import ListingCreator from '@/components/ListingCreator';

export default function MarketplaceScreen() {
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [salesMetrics, setSalesMetrics] = useState<SalesMetrics | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [showListingCreator, setShowListingCreator] = useState(false);
  const [selectedCollectionItem, setSelectedCollectionItem] = useState<CollectionSet | CollectionMoc | CollectionMinifigure | null>(null);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [collectionItems, setCollectionItems] = useState<(CollectionSet | CollectionMoc | CollectionMinifigure)[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [listingsData, metricsData] = await Promise.all([
        storageService.getMarketplaceListings(),
        marketplaceService.calculateSalesMetrics()
      ]);
      
      setListings(listingsData);
      setSalesMetrics(metricsData);
    } catch (error) {
      console.error('Error loading marketplace data:', error);
    }
  };

  const loadCollectionItems = async () => {
    try {
      const [sets, mocs, minifigs] = await Promise.all([
        storageService.getCollectionSets(),
        storageService.getCollectionMocs(),
        storageService.getCollectionMinifigures()
      ]);
      
      // Filter out items that are already listed
      const listedItemIds = new Set(listings.map(l => l.collection_item_id));
      const availableItems = [...sets, ...mocs, ...minifigs].filter(
        item => !listedItemIds.has(item.id)
      );
      
      setCollectionItems(availableItems);
    } catch (error) {
      console.error('Error loading collection items:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCreateListing = async () => {
    await loadCollectionItems();
    setShowCollectionModal(true);
  };

  const handleSelectCollectionItem = (item: CollectionSet | CollectionMoc | CollectionMinifigure) => {
    setSelectedCollectionItem(item);
    setShowCollectionModal(false);
    setShowListingCreator(true);
  };

  const handleListingCreated = (listing: MarketplaceListing) => {
    setListings(prev => [...prev, listing]);
    loadData(); // Refresh metrics
  };

  const handleDeleteListing = (listing: MarketplaceListing) => {
    Alert.alert(
      'Delete Listing',
      `Are you sure you want to delete "${listing.listing_title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await storageService.deleteMarketplaceListing(listing.id);
            loadData();
          }
        }
      ]
    );
  };

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.listing_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         listing.item_num.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'ALL' || listing.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return '#6b7280';
      case 'ACTIVE': return '#10b981';
      case 'SOLD': return '#2563eb';
      case 'CANCELLED': return '#ef4444';
      case 'EXPIRED': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'DRAFT': return <Edit3 size={16} color={getStatusColor(status)} />;
      case 'ACTIVE': return <Eye size={16} color={getStatusColor(status)} />;
      case 'SOLD': return <DollarSign size={16} color={getStatusColor(status)} />;
      default: return <ShoppingCart size={16} color={getStatusColor(status)} />;
    }
  };

  const formatStatus = (status: string) => {
    return status.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Marketplace</Text>
          <Text style={styles.subtitle}>{listings.length} listings</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={handleCreateListing}>
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Sales Metrics */}
      {salesMetrics && (
        <View style={styles.metricsContainer}>
          <View style={styles.metricsCard}>
            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <ShoppingCart size={20} color="#2563eb" />
                <Text style={styles.metricValue}>{salesMetrics.active_listings}</Text>
                <Text style={styles.metricLabel}>Active</Text>
              </View>
              <View style={styles.metricItem}>
                <DollarSign size={20} color="#10b981" />
                <Text style={styles.metricValue}>${salesMetrics.total_revenue.toFixed(0)}</Text>
                <Text style={styles.metricLabel}>Revenue</Text>
              </View>
              <View style={styles.metricItem}>
                <TrendingUp size={20} color="#8b5cf6" />
                <Text style={styles.metricValue}>{salesMetrics.conversion_rate.toFixed(1)}%</Text>
                <Text style={styles.metricLabel}>Conversion</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search listings..."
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
        {['ALL', 'DRAFT', 'ACTIVE', 'SOLD', 'CANCELLED', 'EXPIRED'].map(status => (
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
        style={styles.listingsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredListings.length === 0 ? (
          <View style={styles.emptyState}>
            <ShoppingCart size={64} color="#9ca3af" />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'No matching listings found' : 'No listings created yet'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery ? 'Try adjusting your search' : 'Create your first listing to start selling'}
            </Text>
          </View>
        ) : (
          filteredListings.map(listing => (
            <TouchableOpacity key={listing.id} style={styles.listingCard}>
              <View style={styles.listingHeader}>
                <View style={styles.listingInfo}>
                  <Text style={styles.listingTitle} numberOfLines={2}>
                    {listing.listing_title}
                  </Text>
                  <Text style={styles.listingNumber}>
                    {listing.item_num} • {listing.condition}
                  </Text>
                </View>
                <View style={styles.statusContainer}>
                  {getStatusIcon(listing.status)}
                  <Text style={[styles.statusText, { color: getStatusColor(listing.status) }]}>
                    {formatStatus(listing.status)}
                  </Text>
                </View>
              </View>
              
              <View style={styles.listingBody}>
                <View style={styles.priceContainer}>
                  <Text style={styles.askingPrice}>${listing.asking_price.toFixed(2)}</Text>
                  {listing.minimum_price && (
                    <Text style={styles.minimumPrice}>
                      Min: ${listing.minimum_price.toFixed(2)}
                    </Text>
                  )}
                </View>
                
                <View style={styles.platformsContainer}>
                  {listing.platforms.map((platform, index) => (
                    <View key={index} style={[
                      styles.platformBadge,
                      { backgroundColor: platform.status === 'ACTIVE' ? '#dcfce7' : '#f3f4f6' }
                    ]}>
                      <Text style={[
                        styles.platformText,
                        { color: platform.status === 'ACTIVE' ? '#166534' : '#6b7280' }
                      ]}>
                        {platform.platform}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.listingFooter}>
                <Text style={styles.createdDate}>
                  Created {new Date(listing.created_at).toLocaleDateString()}
                </Text>
                <View style={styles.listingActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => console.log('Edit listing')}
                  >
                    <Edit3 size={16} color="#6b7280" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleDeleteListing(listing)}
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Collection Items Modal */}
      <Modal visible={showCollectionModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Item to List</Text>
            <TouchableOpacity
              onPress={() => setShowCollectionModal(false)}
              style={styles.closeButton}
            >
              <X size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            {collectionItems.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.collectionItemCard}
                onPress={() => handleSelectCollectionItem(item)}
              >
                <Text style={styles.collectionItemName}>
                  {'set_num' in item ? item.set_data.name :
                   'moc_num' in item ? item.moc_data.name :
                   'fig_num' in item ? item.minifig_data.name : 'Unknown'}
                </Text>
                <Text style={styles.collectionItemNumber}>
                  {'set_num' in item ? item.set_num :
                   'moc_num' in item ? item.moc_num :
                   'fig_num' in item ? item.fig_num : 'Unknown'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>

      {/* Listing Creator */}
      {selectedCollectionItem && (
        <ListingCreator
          visible={showListingCreator}
          onClose={() => {
            setShowListingCreator(false);
            setSelectedCollectionItem(null);
          }}
          collectionItem={selectedCollectionItem}
          onListingCreated={handleListingCreated}
        />
      )}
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
    backgroundColor: '#10b981',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#10b981',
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
  metricsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
  },
  metricsCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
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
  listingsList: {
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
  listingCard: {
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
  listingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  listingInfo: {
    flex: 1,
    marginRight: 12,
  },
  listingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  listingNumber: {
    fontSize: 14,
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
  },
  listingBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  priceContainer: {
    alignItems: 'flex-start',
  },
  askingPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  minimumPrice: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  platformsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  platformBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 4,
    marginBottom: 4,
  },
  platformText: {
    fontSize: 10,
    fontWeight: '600',
  },
  listingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  createdDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  listingActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  collectionItemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginVertical: 4,
  },
  collectionItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  collectionItemNumber: {
    fontSize: 14,
    color: '#6b7280',
  },
});