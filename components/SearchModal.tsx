import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Image,
} from 'react-native';
import { X, Search, Plus } from 'lucide-react-native';
import { rebrickableService } from '@/services/rebrickable';
import { bricklinkService } from '@/services/bricklink';
import { LegoSet, LegoMoc, LegoMinifigure } from '@/types/lego';

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (item: LegoSet | LegoMoc | LegoMinifigure) => void;
  type: 'sets' | 'mocs' | 'minifigs';
  title: string;
}

export default function SearchModal({ visible, onClose, onSelect, type, title }: SearchModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<(LegoSet | LegoMoc | LegoMinifigure)[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchSource, setSearchSource] = useState<'rebrickable' | 'bricklink'>('rebrickable');

  useEffect(() => {
    if (searchQuery.length > 2) {
      searchItems();
    } else {
      setResults([]);
    }
  }, [searchQuery]);

  const searchItems = async () => {
    setLoading(true);
    try {
      let response;
      if (type === 'sets') {
        response = await rebrickableService.searchSetsHybrid(searchQuery);
      } else if (type === 'mocs') {
        response = await rebrickableService.searchMocs(searchQuery);
      } else if (type === 'minifigs') {
        if (searchSource === 'rebrickable') {
          response = await rebrickableService.searchMinifigs(searchQuery);
        } else {
          response = await bricklinkService.searchMinifigs(searchQuery);
        }
      }
      setResults(response.results || response.data || []);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: LegoSet | LegoMoc | LegoMinifigure }) => {
    const isSet = 'set_num' in item;
    const isMoc = 'moc_num' in item;
    const isMinifig = 'fig_num' in item;
    
    let imageUrl: string | undefined;
    let itemNum: string;
    let subtitle: string;
    
    if (isMinifig) {
      const minifig = item as LegoMinifigure;
      imageUrl = minifig.fig_img_url;
      itemNum = minifig.fig_num;
      subtitle = `${minifig.num_parts} parts${minifig.set_name ? ` • From: ${minifig.set_name}` : ''}`;
    } else if (isSet) {
      const set = item as LegoSet;
      imageUrl = set.set_img_url;
      itemNum = set.set_num;
      subtitle = `${set.year} • ${set.num_parts} parts`;
    } else {
      const moc = item as LegoMoc;
      imageUrl = moc.moc_img_url;
      itemNum = moc.moc_num;
      subtitle = `by ${moc.designer_name} • ${moc.num_parts} parts`;
    }

    return (
      <TouchableOpacity style={styles.resultItem} onPress={() => onSelect(item)}>
        <View style={styles.itemImage}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.image} />
          ) : (
            <View style={styles.placeholderImage}>
              <Text style={styles.placeholderText}>{itemNum}</Text>
            </View>
          )}
        </View>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
          <Text style={styles.itemSubtitle}>{subtitle}</Text>
          <Text style={styles.itemNumber}>{itemNum}</Text>
        </View>
        <TouchableOpacity style={styles.addButton}>
          <Plus size={20} color="#2563eb" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {type === 'minifigs' && (
          <View style={styles.sourceSelector}>
            <TouchableOpacity
              style={[
                styles.sourceButton,
                searchSource === 'rebrickable' && styles.sourceButtonActive
              ]}
              onPress={() => setSearchSource('rebrickable')}
            >
              <Text style={[
                styles.sourceButtonText,
                searchSource === 'rebrickable' && styles.sourceButtonTextActive
              ]}>
                Rebrickable
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.sourceButton,
                searchSource === 'bricklink' && styles.sourceButtonActive
              ]}
              onPress={() => setSearchSource('bricklink')}
            >
              <Text style={[
                styles.sourceButtonText,
                searchSource === 'bricklink' && styles.sourceButtonTextActive
              ]}>
                Bricklink
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#6b7280" />
            <TextInput
              style={styles.searchInput}
              placeholder={`Search ${type}...`}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
          </View>
        </View>

        <View style={styles.resultsContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2563eb" />
              <Text style={styles.loadingText}>Searching...</Text>
            </View>
          ) : results.length > 0 ? (
            <FlatList
              data={results}
              renderItem={renderItem}
              keyExtractor={(item) => {
                if ('set_num' in item) return item.set_num;
                if ('moc_num' in item) return item.moc_num;
                if ('fig_num' in item) return item.fig_num;
                return Math.random().toString();
              }}
              showsVerticalScrollIndicator={false}
            />
          ) : searchQuery.length > 2 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No {type} found</Text>
              <Text style={styles.emptySubtext}>Try a different search term</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Start typing to search</Text>
              <Text style={styles.emptySubtext}>Search for {type} by name or number</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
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
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  closeButton: {
    padding: 8,
  },
  sourceSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  sourceButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  sourceButtonActive: {
    backgroundColor: '#2563eb',
  },
  sourceButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  sourceButtonTextActive: {
    color: '#ffffff',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#111827',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  resultItem: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImage: {
    width: 60,
    height: 60,
    marginRight: 16,
  },
  image: {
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
  addButton: {
    padding: 8,
    justifyContent: 'center',
  },
});