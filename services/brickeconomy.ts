// BrickEconomy API service for pricing and value data
const BRICKECONOMY_BASE_URL = 'https://www.brickeconomy.com/api';

// You'll need to get your API key from BrickEconomy
const API_KEY = process.env.EXPO_PUBLIC_BRICKECONOMY_API_KEY || '';

import { CollectionSet } from '@/types/lego';

class BrickEconomyService {
  private async makeRequest<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${BRICKECONOMY_BASE_URL}${endpoint}`);
    
    // Add API key to headers
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    };
    
    // Add additional parameters
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }

    const response = await fetch(url.toString(), { headers });
    
    if (!response.ok) {
      throw new Error(`BrickEconomy API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Get current market price for a set
  async getSetPrice(setNum: string, condition: 'new' | 'used' = 'used') {
    try {
      return await this.makeRequest(`/get_prices`, {
        type: 'set',
        item_no: setNum,
        new_or_used: condition === 'new' ? 'N' : 'U',
        country_code: 'US',
        currency_code: 'USD'
      });
    } catch (error) {
      console.error(`Error fetching price for set ${setNum}:`, error);
      return null;
    }
  }

  // Get price for individual parts
  async getPartPrice(partNum: string, colorId: number, condition: 'new' | 'used' = 'used') {
    try {
      return await this.makeRequest(`/get_prices`, {
        type: 'part',
        item_no: partNum,
        color_id: colorId.toString(),
        new_or_used: condition === 'new' ? 'N' : 'U',
        country_code: 'US',
        currency_code: 'USD'
      });
    } catch (error) {
      console.error(`Error fetching price for part ${partNum}:`, error);
      return null;
    }
  }

  // Get price history and trends
  async getPriceHistory(setNum: string, days: number = 90) {
    try {
      return await this.makeRequest(`/get_price_history`, {
        type: 'set',
        item_no: setNum,
        days: days.toString()
      });
    } catch (error) {
      console.error(`Error fetching price history for ${setNum}:`, error);
      return null;
    }
  }

  // Calculate estimated value for a collection set
  async calculateSetValue(collectionSet: CollectionSet): Promise<number> {
    try {
      const condition = this.mapStatusToCondition(collectionSet.status);
      const priceData = await this.getSetPrice(collectionSet.set_num, condition);
      
      if (!priceData || !priceData.avg_price) {
        return 0;
      }

      // Apply condition and completeness modifiers
      let basePrice = priceData.avg_price;
      
      // Adjust for completeness
      if (collectionSet.completeness_percentage < 100) {
        basePrice *= (collectionSet.completeness_percentage / 100) * 0.8;
      }
      
      // Adjust for box and instructions
      if (!collectionSet.has_original_box) {
        basePrice *= 0.85;
      }
      
      if (!collectionSet.has_instructions) {
        basePrice *= 0.95;
      }

      return Math.round(basePrice * 100) / 100;
    } catch (error) {
      console.error('Error calculating set value:', error);
      return 0;
    }
  }

  // Calculate total collection value
  async calculateCollectionValue(collectionSets: CollectionSet[]): Promise<number> {
    let totalValue = 0;
    
    for (const set of collectionSets) {
      const value = await this.calculateSetValue(set);
      totalValue += value;
    }
    
    return Math.round(totalValue * 100) / 100;
  }

  private mapStatusToCondition(status: string): 'new' | 'used' {
    switch (status) {
      case 'NISB':
        return 'new';
      default:
        return 'used';
    }
  }

  // Get suggested selling price with profit margin
  getSuggestedSellingPrice(currentValue: number, condition: string, profitMargin: number = 0.2): number {
    let basePrice = currentValue;
    
    // Apply condition adjustments for selling
    switch (condition) {
      case 'NISB':
        basePrice *= 1.1;
        break;
      case 'COMPLETE_WITH_BOX':
        basePrice *= 1.0;
        break;
      case 'COMPLETE_NO_BOX':
        basePrice *= 0.9;
        break;
      case 'INCOMPLETE':
        basePrice *= 0.7;
        break;
      case 'PARTS_ONLY':
        basePrice *= 0.5;
        break;
    }
    
    // Add profit margin
    basePrice *= (1 + profitMargin);
    
    return Math.round(basePrice * 100) / 100;
  }

  // Market trend analysis
  async getMarketTrends(setNums: string[]) {
    const trends = {
      increasing: 0,
      decreasing: 0,
      stable: 0,
      trending_up: [] as string[],
      trending_down: [] as string[]
    };

    for (const setNum of setNums) {
      try {
        const history = await this.getPriceHistory(setNum, 30);
        if (history && history.length > 1) {
          const recent = history[history.length - 1].avg_price;
          const older = history[0].avg_price;
          const change = (recent - older) / older;

          if (change > 0.05) {
            trends.increasing++;
            trends.trending_up.push(setNum);
          } else if (change < -0.05) {
            trends.decreasing++;
            trends.trending_down.push(setNum);
          } else {
            trends.stable++;
          }
        }
      } catch (error) {
        console.error(`Error analyzing trend for ${setNum}:`, error);
      }
    }

    return trends;
  }
}

export const brickEconomyService = new BrickEconomyService();