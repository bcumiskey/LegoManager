import { MarketplaceListing, ListingTemplate, PricingSuggestion, SalesMetrics, MarketplacePlatform } from '@/types/lego';
import { storageService } from './storage';
import { brickEconomyService } from './brickeconomy';
import { rebrickableService } from './rebrickable';

class MarketplaceService {
  // Generate smart pricing suggestions based on market data
  async generatePricingSuggestion(
    itemType: 'SET' | 'MOC' | 'MINIFIG' | 'PART',
    itemNum: string,
    condition: string,
    completeness: string,
    hasBox: boolean,
    hasInstructions: boolean
  ): Promise<PricingSuggestion> {
    try {
      let basePrice = 0;
      let marketAverage = 0;
      let recentSales: number[] = [];

      // Get market data based on item type
      if (itemType === 'SET') {
        const priceData = await brickEconomyService.getSetPrice(itemNum, condition === 'NEW' ? 'new' : 'used');
        if (priceData) {
          basePrice = priceData.avg_price || 0;
          marketAverage = priceData.avg_price || 0;
        }
      }

      // Apply condition modifiers
      let conditionMultiplier = 1.0;
      switch (condition) {
        case 'NEW': conditionMultiplier = 1.0; break;
        case 'LIKE_NEW': conditionMultiplier = 0.95; break;
        case 'EXCELLENT': conditionMultiplier = 0.9; break;
        case 'GOOD': conditionMultiplier = 0.8; break;
        case 'ACCEPTABLE': conditionMultiplier = 0.7; break;
      }

      // Apply completeness modifiers
      let completenessMultiplier = 1.0;
      switch (completeness) {
        case 'COMPLETE': completenessMultiplier = 1.0; break;
        case 'INCOMPLETE': completenessMultiplier = 0.7; break;
        case 'PARTS_ONLY': completenessMultiplier = 0.5; break;
      }

      // Apply box and instructions modifiers
      let boxMultiplier = hasBox ? 1.0 : 0.9;
      let instructionsMultiplier = hasInstructions ? 1.0 : 0.95;

      const adjustedPrice = basePrice * conditionMultiplier * completenessMultiplier * boxMultiplier * instructionsMultiplier;

      // Generate different pricing strategies
      const strategies = {
        MARKET_PRICE: adjustedPrice,
        COMPETITIVE: adjustedPrice * 0.95,
        PREMIUM: adjustedPrice * 1.1,
        QUICK_SALE: adjustedPrice * 0.85
      };

      return {
        suggested_price: Math.round(strategies.MARKET_PRICE * 100) / 100,
        market_average: Math.round(marketAverage * 100) / 100,
        recent_sales: recentSales,
        confidence_score: basePrice > 0 ? 0.8 : 0.3,
        strategy: 'MARKET_PRICE',
        reasoning: this.generatePricingReasoning(condition, completeness, hasBox, hasInstructions),
        comparable_listings: [] // Would be populated with real marketplace data
      };
    } catch (error) {
      console.error('Error generating pricing suggestion:', error);
      return {
        suggested_price: 0,
        market_average: 0,
        recent_sales: [],
        confidence_score: 0,
        strategy: 'MARKET_PRICE',
        reasoning: 'Unable to determine pricing due to insufficient market data',
        comparable_listings: []
      };
    }
  }

  private generatePricingReasoning(condition: string, completeness: string, hasBox: boolean, hasInstructions: boolean): string {
    const factors = [];
    
    if (condition === 'NEW') factors.push('pristine condition');
    else if (condition === 'EXCELLENT') factors.push('excellent condition');
    else if (condition === 'GOOD') factors.push('good condition with minor wear');
    
    if (completeness === 'COMPLETE') factors.push('100% complete');
    else if (completeness === 'INCOMPLETE') factors.push('missing some pieces');
    
    if (hasBox) factors.push('includes original box');
    if (hasInstructions) factors.push('includes instructions');
    
    return `Pricing based on ${factors.join(', ')}.`;
  }

  // Generate listing title and description
  generateListingContent(
    listing: Partial<MarketplaceListing>,
    template?: ListingTemplate
  ): { title: string; description: string } {
    const item = listing.item_data;
    if (!item) {
      return { title: 'LEGO Item', description: 'LEGO item for sale.' };
    }

    // Generate title
    let title = '';
    if ('set_num' in item) {
      title = `LEGO ${item.set_num} ${item.name} (${item.year})`;
    } else if ('moc_num' in item) {
      title = `LEGO MOC ${item.moc_num} ${item.name}`;
    } else if ('fig_num' in item) {
      title = `LEGO Minifigure ${item.fig_num} ${item.name}`;
    } else {
      title = `LEGO ${item.name}`;
    }

    // Add condition to title
    if (listing.condition && listing.condition !== 'GOOD') {
      title += ` - ${listing.condition}`;
    }

    // Generate description
    let description = `${item.name}\n\n`;
    
    if ('set_num' in item) {
      description += `Set Number: ${item.set_num}\n`;
      description += `Year: ${item.year}\n`;
      description += `Pieces: ${item.num_parts}\n\n`;
    }

    description += `Condition: ${listing.condition || 'Good'}\n`;
    description += `Completeness: ${listing.completeness || 'Complete'}\n`;
    description += `Original Box: ${listing.has_box ? 'Yes' : 'No'}\n`;
    description += `Instructions: ${listing.has_instructions ? 'Yes' : 'No'}\n\n`;

    description += 'From a smoke-free, pet-free home. Fast shipping with careful packaging.\n\n';
    description += 'Check out my other LEGO listings!';

    return { title: title.substring(0, 80), description };
  }

  // Create a new marketplace listing
  async createListing(listingData: Partial<MarketplaceListing>): Promise<MarketplaceListing> {
    const { title, description } = this.generateListingContent(listingData);
    
    const listing: MarketplaceListing = {
      id: Date.now().toString(),
      item_type: listingData.item_type!,
      item_num: listingData.item_num!,
      item_data: listingData.item_data!,
      collection_item_id: listingData.collection_item_id!,
      status: 'DRAFT',
      platforms: [],
      listing_title: title,
      description: description,
      condition: listingData.condition || 'GOOD',
      completeness: listingData.completeness || 'COMPLETE',
      has_box: listingData.has_box || false,
      has_instructions: listingData.has_instructions || false,
      asking_price: listingData.asking_price || 0,
      minimum_price: listingData.minimum_price,
      auto_accept_price: listingData.auto_accept_price,
      shipping_cost: listingData.shipping_cost,
      quantity: listingData.quantity || 1,
      images: listingData.images || [],
      tags: listingData.tags || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      expires_at: listingData.expires_at
    };

    await storageService.saveMarketplaceListing(listing);
    return listing;
  }

  // Publish listing to selected platforms
  async publishListing(listingId: string, platforms: string[]): Promise<void> {
    const listing = await storageService.getMarketplaceListing(listingId);
    if (!listing) throw new Error('Listing not found');

    const platformConfigs: MarketplacePlatform[] = platforms.map(platform => ({
      platform: platform as any,
      status: 'PENDING',
      fees_percentage: this.getPlatformFees(platform),
      last_sync: new Date().toISOString()
    }));

    // In a real implementation, this would make API calls to each platform
    for (const platformConfig of platformConfigs) {
      try {
        // Mock API call - replace with actual platform integration
        await this.publishToPlatform(listing, platformConfig);
        platformConfig.status = 'ACTIVE';
        platformConfig.listing_id = `mock_${Date.now()}`;
        platformConfig.listing_url = `https://${platformConfig.platform.toLowerCase()}.com/listing/${platformConfig.listing_id}`;
      } catch (error) {
        platformConfig.status = 'ERROR';
        platformConfig.error_message = (error as Error).message;
      }
    }

    listing.platforms = platformConfigs;
    listing.status = platformConfigs.some(p => p.status === 'ACTIVE') ? 'ACTIVE' : 'DRAFT';
    listing.updated_at = new Date().toISOString();

    await storageService.saveMarketplaceListing(listing);
  }

  private async publishToPlatform(listing: MarketplaceListing, platform: MarketplacePlatform): Promise<void> {
    // Mock implementation - in reality, this would integrate with each platform's API
    console.log(`Publishing to ${platform.platform}:`, listing.listing_title);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock success for demo purposes
    if (Math.random() > 0.1) { // 90% success rate
      return;
    } else {
      throw new Error(`Failed to publish to ${platform.platform}`);
    }
  }

  private getPlatformFees(platform: string): number {
    const feeMap: Record<string, number> = {
      'BRICKLINK': 3.0,
      'EBAY': 10.0,
      'FACEBOOK': 5.0,
      'MERCARI': 10.0,
      'LOCAL': 0.0
    };
    return feeMap[platform] || 5.0;
  }

  // Calculate sales metrics
  async calculateSalesMetrics(): Promise<SalesMetrics> {
    const listings = await storageService.getMarketplaceListings();
    const transactions = await storageService.getSalesTransactions();

    const activeListings = listings.filter(l => l.status === 'ACTIVE').length;
    const soldListings = listings.filter(l => l.status === 'SOLD').length;
    
    const totalRevenue = transactions
      .filter(t => t.transaction_type === 'SALE')
      .reduce((sum, t) => sum + t.total_amount, 0);
    
    const totalFees = transactions
      .filter(t => t.transaction_type === 'SALE')
      .reduce((sum, t) => sum + t.fees, 0);

    return {
      total_listings: listings.length,
      active_listings: activeListings,
      sold_listings: soldListings,
      total_revenue: totalRevenue,
      total_fees: totalFees,
      net_profit: totalRevenue - totalFees,
      average_sale_time: 14, // Mock data
      conversion_rate: listings.length > 0 ? (soldListings / listings.length) * 100 : 0,
      top_selling_themes: [], // Would be calculated from actual sales data
      platform_performance: [] // Would be calculated from platform-specific data
    };
  }

  // Bulk listing operations
  async createBulkListings(collectionItemIds: string[], template: ListingTemplate): Promise<MarketplaceListing[]> {
    const listings: MarketplaceListing[] = [];
    
    for (const itemId of collectionItemIds) {
      // Get collection item data
      const sets = await storageService.getCollectionSets();
      const mocs = await storageService.getCollectionMocs();
      const minifigs = await storageService.getCollectionMinifigures();
      
      const collectionItem = [...sets, ...mocs, ...minifigs].find(item => item.id === itemId);
      if (!collectionItem) continue;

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
        continue;
      }

      const listing = await this.createListing({
        item_type: itemType as any,
        item_num: itemNum,
        item_data: itemData,
        collection_item_id: itemId,
        condition: 'GOOD',
        completeness: 'COMPLETE',
        has_box: true,
        has_instructions: true,
        asking_price: 0, // Will be set based on pricing suggestion
        images: collectionItem.images || []
      });

      listings.push(listing);
    }

    return listings;
  }
}

export const marketplaceService = new MarketplaceService();