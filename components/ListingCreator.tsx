import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  Image,
} from 'react-native';
import { X, DollarSign, Tag, Camera, Send, Loader } from 'lucide-react-native';
import { MarketplaceListing, PricingSuggestion, CollectionSet, CollectionMoc, CollectionMinifigure } from '@/types/lego';
import { marketplaceService } from '@/services/marketplace';
import ImageGallery from './ImageGallery';

interface ListingCreatorProps {
  visible: boolean;
  onClose: () => void;
  collectionItem: CollectionSet | CollectionMoc | CollectionMinifigure;
  onListingCreated: (listing: MarketplaceListing) => void;
}

export default function ListingCreator({ 
  visible, 
  onClose, 
  collectionItem, 
  onListingCreated 
}: ListingCreatorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState<'NEW' | 'LIKE_NEW' | 'EXCELLENT' | 'GOOD' | 'ACCEPTABLE'>('GOOD');
  const [completeness, setCompleteness] = useState<'COMPLETE' | 'INCOMPLETE' | 'PARTS_ONLY'>('COMPLETE');
  const [hasBox, setHasBox] = useState(false);
  const [hasInstructions, setHasInstructions] = useState(false);
  const [askingPrice, setAskingPrice] = useState('');
  const [minimumPrice, setMinimumPrice] = useState('');
  const [shippingCost, setShippingCost] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['BRICKLINK']);
  const [images, setImages] = useState<string[]>([]);
  const [pricingSuggestion, setPricingSuggestion] = useState<PricingSuggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPricing, setLoadingPricing] = useState(false);

  const platforms = [
    { id: 'BRICKLINK', name: 'BrickLink', fees: '3%' },
    { id: 'EBAY', name: 'eBay', fees: '10%' },
    { id: 'FACEBOOK', name: 'Facebook Marketplace', fees: '5%' },
    { id: 'MERCARI', name: 'Mercari', fees: '10%' },
    { id: 'LOCAL', name: 'Local Sale', fees: '0%' },
  ];

  useEffect(() => {
    if (visible && collectionItem) {
      initializeListing();
    }
  }, [visible, collectionItem]);

  const initializeListing = async () => {
    // Initialize form with collection item data
    let itemData, itemType, itemNum;
    
    if ('set_num' in collectionItem) {
      itemData = collectionItem.set_data;
      itemType = 'SET';
      itemNum = collectionItem.set_num;
      setHasBox(collectionItem.has_original_box);
      setHasInstructions(collectionItem.has_instructions);
    } else if ('moc_num' in collectionItem) {
      itemData = collectionItem.moc_data;
      itemType = 'MOC';
      itemNum = collectionItem.moc_num;
    } else if ('fig_num' in collectionItem) {
      itemData = collectionItem.minifig_data;
      itemType = 'MINIFIG';
      itemNum = collectionItem.fig_num;
    }

    if (itemData) {
      const { title: generatedTitle, description: generatedDescription } = 
        marketplaceService.generateListingContent({
          item_data: itemData,
          condition,
          completeness,
          has_box: hasBox,
          has_instructions: hasInstructions
        });
      
      setTitle(generatedTitle);
      setDescription(generatedDescription);
      setImages(collectionItem.images || []);
      
      // Get pricing suggestion
      await getPricingSuggestion();
    }
  };

  const getPricingSuggestion = async () => {
    if (!collectionItem) return;
    
    setLoadingPricing(true);
    try {
      let itemType: 'SET' | 'MOC' | 'MINIFIG' | 'PART';
      let itemNum: string;
      
      if ('set_num' in collectionItem) {
        itemType = 'SET';
        itemNum = collectionItem.set_num;
      } else if ('moc_num' in collectionItem) {
        itemType = 'MOC';
        itemNum = collectionItem.moc_num;
      } else if ('fig_num' in collectionItem) {
        itemType = 'MINIFIG';
        itemNum = collectionItem.fig_num;
      } else {
        return;
      }

      const suggestion = await marketplaceService.generatePricingSuggestion(
        itemType,
        itemNum,
        condition,
        completeness,
        hasBox,
        hasInstructions
      );
      
      setPricingSuggestion(suggestion);
      if (suggestion.suggested_price > 0) {
        setAskingPrice(suggestion.suggested_price.toString());
        setMinimumPrice((suggestion.suggested_price * 0.85).toFixed(2));
      }
    } catch (error) {
      console.error('Error getting pricing suggestion:', error);
    } finally {
      setLoadingPricing(false);
    }
  };

  const togglePlatform = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId)
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const createListing = async () => {
    if (!collectionItem || !title.trim() || !askingPrice) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      let itemData, itemType, itemNum;
      
      if ('set_num' in collectionItem) {
        itemData = collectionItem.set_data;
        itemType = 'SET';
        itemNum = collectionItem.set_num;
      } else if ('moc_num' in collectionItem) {
        itemData = collectionItem.moc_data;
        itemType = 'MOC';
        itemNum = collectionItem.moc_num;
      } else if ('fig_num' in collectionItem) {
        itemData = collectionItem.minifig_data;
        itemType = 'MINIFIG';
        itemNum = collectionItem.fig_num;
      } else {
        throw new Error('Invalid collection item');
      }

      const listing = await marketplaceService.createListing({
        item_type: itemType as any,
        item_num: itemNum,
        item_data: itemData,
        collection_item_id: collectionItem.id,
        listing_title: title,
        description: description,
        condition: condition,
        completeness: completeness,
        has_box: hasBox,
        has_instructions: hasInstructions,
        asking_price: parseFloat(askingPrice),
        minimum_price: minimumPrice ? parseFloat(minimumPrice) : undefined,
        shipping_cost: shippingCost ? parseFloat(shippingCost) : undefined,
        images: images
      });

      // Publish to selected platforms
      if (selectedPlatforms.length > 0) {
        await marketplaceService.publishListing(listing.id, selectedPlatforms);
      }

      onListingCreated(listing);
      onClose();
      Alert.alert('Success', 'Listing created successfully!');
    } catch (error) {
      console.error('Error creating listing:', error);
      Alert.alert('Error', 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Listing</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Item Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Item Information</Text>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>
                {'set_num' in collectionItem ? collectionItem.set_data.name :
                 'moc_num' in collectionItem ? collectionItem.moc_data.name :
                 'fig_num' in collectionItem ? collectionItem.minifig_data.name : 'Unknown'}
              </Text>
              <Text style={styles.itemNumber}>
                {'set_num' in collectionItem ? collectionItem.set_num :
                 'moc_num' in collectionItem ? collectionItem.moc_num :
                 'fig_num' in collectionItem ? collectionItem.fig_num : 'Unknown'}
              </Text>
            </View>
          </View>

          {/* Listing Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Listing Details</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Title *</Text>
              <TextInput
                style={styles.textInput}
                value={title}
                onChangeText={setTitle}
                placeholder="Enter listing title"
                maxLength={80}
              />
              <Text style={styles.charCount}>{title.length}/80</Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe the item condition, completeness, etc."
                multiline
                numberOfLines={6}
              />
            </View>
          </View>

          {/* Condition & Completeness */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Condition & Completeness</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Condition</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {['NEW', 'LIKE_NEW', 'EXCELLENT', 'GOOD', 'ACCEPTABLE'].map(cond => (
                  <TouchableOpacity
                    key={cond}
                    style={[
                      styles.conditionChip,
                      condition === cond && styles.conditionChipActive
                    ]}
                    onPress={() => setCondition(cond as any)}
                  >
                    <Text style={[
                      styles.conditionChipText,
                      condition === cond && styles.conditionChipTextActive
                    ]}>
                      {cond.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.label}>Has Original Box</Text>
              <Switch
                value={hasBox}
                onValueChange={setHasBox}
                trackColor={{ false: '#e5e7eb', true: '#93c5fd' }}
                thumbColor={hasBox ? '#2563eb' : '#f3f4f6'}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.label}>Has Instructions</Text>
              <Switch
                value={hasInstructions}
                onValueChange={setHasInstructions}
                trackColor={{ false: '#e5e7eb', true: '#93c5fd' }}
                thumbColor={hasInstructions ? '#2563eb' : '#f3f4f6'}
              />
            </View>
          </View>

          {/* Pricing */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Pricing</Text>
              <TouchableOpacity
                style={styles.pricingButton}
                onPress={getPricingSuggestion}
                disabled={loadingPricing}
              >
                {loadingPricing ? (
                  <Loader size={16} color="#2563eb" />
                ) : (
                  <DollarSign size={16} color="#2563eb" />
                )}
                <Text style={styles.pricingButtonText}>
                  {loadingPricing ? 'Loading...' : 'Get Suggestion'}
                </Text>
              </TouchableOpacity>
            </View>

            {pricingSuggestion && (
              <View style={styles.pricingSuggestion}>
                <Text style={styles.suggestionTitle}>
                  Suggested Price: ${pricingSuggestion.suggested_price.toFixed(2)}
                </Text>
                <Text style={styles.suggestionReason}>{pricingSuggestion.reasoning}</Text>
              </View>
            )}

            <View style={styles.priceRow}>
              <View style={styles.priceInput}>
                <Text style={styles.label}>Asking Price *</Text>
                <TextInput
                  style={styles.textInput}
                  value={askingPrice}
                  onChangeText={setAskingPrice}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.priceInput}>
                <Text style={styles.label}>Minimum Price</Text>
                <TextInput
                  style={styles.textInput}
                  value={minimumPrice}
                  onChangeText={setMinimumPrice}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
          </View>

          {/* Platforms */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Publish To</Text>
            {platforms.map(platform => (
              <TouchableOpacity
                key={platform.id}
                style={styles.platformRow}
                onPress={() => togglePlatform(platform.id)}
              >
                <View style={styles.platformInfo}>
                  <Text style={styles.platformName}>{platform.name}</Text>
                  <Text style={styles.platformFees}>Fees: {platform.fees}</Text>
                </View>
                <View style={[
                  styles.checkbox,
                  selectedPlatforms.includes(platform.id) && styles.checkboxActive
                ]}>
                  {selectedPlatforms.includes(platform.id) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Images */}
          <ImageGallery
            images={images}
            onImagesChange={setImages}
            maxImages={12}
            editable={true}
          />
        </ScrollView>

        {/* Create Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.createButton, loading && styles.createButtonDisabled]}
            onPress={createListing}
            disabled={loading}
          >
            {loading ? (
              <Loader size={20} color="#ffffff" />
            ) : (
              <Send size={20} color="#ffffff" />
            )}
            <Text style={styles.createButtonText}>
              {loading ? 'Creating...' : 'Create Listing'}
            </Text>
          </TouchableOpacity>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  itemInfo: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  itemNumber: {
    fontSize: 14,
    color: '#6b7280',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
    marginTop: 4,
  },
  conditionChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  conditionChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  conditionChipText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  conditionChipTextActive: {
    color: '#ffffff',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  pricingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
  },
  pricingButtonText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb',
  },
  pricingSuggestion: {
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 4,
  },
  suggestionReason: {
    fontSize: 14,
    color: '#3730a3',
  },
  priceRow: {
    flexDirection: 'row',
    gap: 12,
  },
  priceInput: {
    flex: 1,
  },
  platformRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  platformInfo: {
    flex: 1,
  },
  platformName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  platformFees: {
    fontSize: 12,
    color: '#6b7280',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 8,
  },
  createButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});