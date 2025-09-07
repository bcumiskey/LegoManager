import AsyncStorage from '@react-native-async-storage/async-storage';
import { CollectionSet, CollectionMoc, PartInventory, StorageLocation, LotProcessing, WishlistItem, CollectionMinifigure } from '@/types/lego';

// Local storage service for offline functionality
class StorageService {
  // Collection Sets
  async saveCollectionSet(set: CollectionSet): Promise<void> {
    const existing = await this.getCollectionSets();
    const updated = existing.filter(s => s.id !== set.id);
    updated.push(set);
    await AsyncStorage.setItem('collection_sets', JSON.stringify(updated));
  }

  async getCollectionSets(): Promise<CollectionSet[]> {
    const data = await AsyncStorage.getItem('collection_sets');
    return data ? JSON.parse(data) : [];
  }

  async deleteCollectionSet(id: string): Promise<void> {
    const existing = await this.getCollectionSets();
    const filtered = existing.filter(s => s.id !== id);
    await AsyncStorage.setItem('collection_sets', JSON.stringify(filtered));
  }

  // Collection Minifigures
  async saveCollectionMinifigure(minifigure: CollectionMinifigure): Promise<void> {
    const existing = await this.getCollectionMinifigures();
    const updated = existing.filter(m => m.id !== minifigure.id);
    updated.push(minifigure);
    await AsyncStorage.setItem('collection_minifigures', JSON.stringify(updated));
  }

  async getCollectionMinifigures(): Promise<CollectionMinifigure[]> {
    const data = await AsyncStorage.getItem('collection_minifigures');
    return data ? JSON.parse(data) : [];
  }

  async deleteCollectionMinifigure(id: string): Promise<void> {
    const existing = await this.getCollectionMinifigures();
    const filtered = existing.filter(m => m.id !== id);
    await AsyncStorage.setItem('collection_minifigures', JSON.stringify(filtered));
  }

  // Collection MOCs
  async saveCollectionMoc(moc: CollectionMoc): Promise<void> {
    const existing = await this.getCollectionMocs();
    const updated = existing.filter(m => m.id !== moc.id);
    updated.push(moc);
    await AsyncStorage.setItem('collection_mocs', JSON.stringify(updated));
  }

  async getCollectionMocs(): Promise<CollectionMoc[]> {
    const data = await AsyncStorage.getItem('collection_mocs');
    return data ? JSON.parse(data) : [];
  }

  async deleteCollectionMoc(id: string): Promise<void> {
    const existing = await this.getCollectionMocs();
    const filtered = existing.filter(m => m.id !== id);
    await AsyncStorage.setItem('collection_mocs', JSON.stringify(filtered));
  }

  // Part Inventory
  async savePartInventory(part: PartInventory): Promise<void> {
    const existing = await this.getPartInventory();
    const updated = existing.filter(p => p.id !== part.id);
    updated.push(part);
    await AsyncStorage.setItem('part_inventory', JSON.stringify(updated));
  }

  async getPartInventory(): Promise<PartInventory[]> {
    const data = await AsyncStorage.getItem('part_inventory');
    return data ? JSON.parse(data) : [];
  }

  async searchPartInventory(partNum?: string, colorId?: number, location?: string): Promise<PartInventory[]> {
    const inventory = await this.getPartInventory();
    return inventory.filter(part => {
      if (partNum && !part.part_num.toLowerCase().includes(partNum.toLowerCase())) return false;
      if (colorId && part.color_id !== colorId) return false;
      if (location && !part.storage_location.toLowerCase().includes(location.toLowerCase())) return false;
      return true;
    });
  }

  // Storage Locations
  async saveStorageLocation(location: StorageLocation): Promise<void> {
    const existing = await this.getStorageLocations();
    const updated = existing.filter(l => l.id !== location.id);
    updated.push(location);
    await AsyncStorage.setItem('storage_locations', JSON.stringify(updated));
  }

  async getStorageLocations(): Promise<StorageLocation[]> {
    const data = await AsyncStorage.getItem('storage_locations');
    return data ? JSON.parse(data) : [];
  }

  // Lot Processing
  async saveLotProcessing(lot: LotProcessing): Promise<void> {
    const existing = await this.getLotProcessing();
    const updated = existing.filter(l => l.id !== lot.id);
    updated.push(lot);
    await AsyncStorage.setItem('lot_processing', JSON.stringify(updated));
  }

  async getLotProcessing(): Promise<LotProcessing[]> {
    const data = await AsyncStorage.getItem('lot_processing');
    return data ? JSON.parse(data) : [];
  }

  // Wishlist
  async saveWishlistItem(item: WishlistItem): Promise<void> {
    const existing = await this.getWishlist();
    const updated = existing.filter(w => w.id !== item.id);
    updated.push(item);
    await AsyncStorage.setItem('wishlist', JSON.stringify(updated));
  }

  async getWishlist(): Promise<WishlistItem[]> {
    const data = await AsyncStorage.getItem('wishlist');
    return data ? JSON.parse(data) : [];
  }

  async deleteWishlistItem(id: string): Promise<void> {
    const existing = await this.getWishlist();
    const filtered = existing.filter(w => w.id !== id);
    await AsyncStorage.setItem('wishlist', JSON.stringify(filtered));
  }

  // Custom Field Definitions
  async saveCustomFieldDefinition(field: CustomFieldDefinition): Promise<void> {
    const existing = await this.getCustomFieldDefinitions();
    const updated = existing.filter(f => f.id !== field.id);
    updated.push(field);
    await AsyncStorage.setItem('custom_field_definitions', JSON.stringify(updated));
  }

  async getCustomFieldDefinitions(): Promise<CustomFieldDefinition[]> {
    const data = await AsyncStorage.getItem('custom_field_definitions');
    return data ? JSON.parse(data) : [];
  }

  async deleteCustomFieldDefinition(id: string): Promise<void> {
    const existing = await this.getCustomFieldDefinitions();
    const filtered = existing.filter(f => f.id !== id);
    await AsyncStorage.setItem('custom_field_definitions', JSON.stringify(filtered));
  }

  // Marketplace Listings
  async saveMarketplaceListing(listing: MarketplaceListing): Promise<void> {
    const existing = await this.getMarketplaceListings();
    const updated = existing.filter(l => l.id !== listing.id);
    updated.push(listing);
    await AsyncStorage.setItem('marketplace_listings', JSON.stringify(updated));
  }

  async getMarketplaceListings(): Promise<MarketplaceListing[]> {
    const data = await AsyncStorage.getItem('marketplace_listings');
    return data ? JSON.parse(data) : [];
  }

  async getMarketplaceListing(id: string): Promise<MarketplaceListing | null> {
    const listings = await this.getMarketplaceListings();
    return listings.find(l => l.id === id) || null;
  }

  async deleteMarketplaceListing(id: string): Promise<void> {
    const existing = await this.getMarketplaceListings();
    const filtered = existing.filter(l => l.id !== id);
    await AsyncStorage.setItem('marketplace_listings', JSON.stringify(filtered));
  }

  // Listing Templates
  async saveListingTemplate(template: ListingTemplate): Promise<void> {
    const existing = await this.getListingTemplates();
    const updated = existing.filter(t => t.id !== template.id);
    updated.push(template);
    await AsyncStorage.setItem('listing_templates', JSON.stringify(updated));
  }

  async getListingTemplates(): Promise<ListingTemplate[]> {
    const data = await AsyncStorage.getItem('listing_templates');
    return data ? JSON.parse(data) : [];
  }

  async deleteListingTemplate(id: string): Promise<void> {
    const existing = await this.getListingTemplates();
    const filtered = existing.filter(t => t.id !== id);
    await AsyncStorage.setItem('listing_templates', JSON.stringify(filtered));
  }

  // Sales Transactions
  async saveSalesTransaction(transaction: SalesTransaction): Promise<void> {
    const existing = await this.getSalesTransactions();
    const updated = existing.filter(t => t.id !== transaction.id);
    updated.push(transaction);
    await AsyncStorage.setItem('sales_transactions', JSON.stringify(updated));
  }

  async getSalesTransactions(): Promise<SalesTransaction[]> {
    const data = await AsyncStorage.getItem('sales_transactions');
    return data ? JSON.parse(data) : [];
  }

  async deleteSalesTransaction(id: string): Promise<void> {
    const existing = await this.getSalesTransactions();
    const filtered = existing.filter(t => t.id !== id);
    await AsyncStorage.setItem('sales_transactions', JSON.stringify(filtered));
  }

  // Building Instructions
  async saveBuildingInstruction(instruction: BuildingInstruction): Promise<void> {
    const existing = await this.getBuildingInstructions();
    const updated = existing.filter(i => i.id !== instruction.id);
    updated.push(instruction);
    await AsyncStorage.setItem('building_instructions', JSON.stringify(updated));
  }

  async getBuildingInstructions(): Promise<BuildingInstruction[]> {
    const data = await AsyncStorage.getItem('building_instructions');
    return data ? JSON.parse(data) : [];
  }

  async getBuildingInstructionsForItem(itemType: 'SET' | 'MOC', itemNum: string): Promise<BuildingInstruction[]> {
    const instructions = await this.getBuildingInstructions();
    return instructions.filter(i => i.item_type === itemType && i.item_num === itemNum);
  }

  async deleteBuildingInstruction(id: string): Promise<void> {
    const existing = await this.getBuildingInstructions();
    const filtered = existing.filter(i => i.id !== id);
    await AsyncStorage.setItem('building_instructions', JSON.stringify(filtered));
  }

  // Cache Rebrickable data for offline use
  async cacheRebrickableData(key: string, data: any): Promise<void> {
    await AsyncStorage.setItem(`rebrickable_${key}`, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
  }

  async getCachedRebrickableData(key: string, maxAge: number = 24 * 60 * 60 * 1000): Promise<any> {
    const cached = await AsyncStorage.getItem(`rebrickable_${key}`);
    if (!cached) return null;

    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > maxAge) return null;

    return data;
  }

  // Analytics helpers
  async getCollectionAnalytics() {
    const sets = await this.getCollectionSets();
    const mocs = await this.getCollectionMocs();
    const parts = await this.getPartInventory();

    const totalValue = sets.reduce((sum, set) => sum + (set.current_value || 0), 0);
    const totalCost = sets.reduce((sum, set) => sum + (set.purchase_price || 0), 0);

    return {
      total_sets: sets.length,
      total_mocs: mocs.length,
      total_parts: parts.reduce((sum, part) => sum + part.quantity, 0),
      total_value: totalValue,
      total_cost: totalCost,
      profit_loss: totalValue - totalCost,
      completion_stats: {
        complete: sets.filter(s => s.completeness_percentage === 100).length,
        incomplete: sets.filter(s => s.completeness_percentage < 100).length,
        nisb: sets.filter(s => s.status === 'NISB').length,
      }
    };
  }
}

export const storageService = new StorageService();