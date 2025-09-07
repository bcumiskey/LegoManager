// Bricklink API service for additional minifigure and parts data
const BRICKLINK_BASE_URL = 'https://api.bricklink.com/api/store/v1';

// You'll need to get your API credentials from https://www.bricklink.com/v3/api/register_consumer.page
const CONSUMER_KEY = process.env.EXPO_PUBLIC_BRICKLINK_CONSUMER_KEY || '';
const CONSUMER_SECRET = process.env.EXPO_PUBLIC_BRICKLINK_CONSUMER_SECRET || '';
const TOKEN = process.env.EXPO_PUBLIC_BRICKLINK_TOKEN || '';
const TOKEN_SECRET = process.env.EXPO_PUBLIC_BRICKLINK_TOKEN_SECRET || '';

import { LegoMinifigure } from '@/types/lego';

class BricklinkService {
  private async makeRequest<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    // Note: Bricklink uses OAuth 1.0a which is complex to implement in React Native
    // For now, we'll create a mock implementation that returns sample data
    // In production, you would need to implement proper OAuth 1.0a authentication
    
    console.warn('Bricklink API integration requires OAuth 1.0a authentication setup');
    
    // Mock data for development - replace with actual API calls once OAuth is set up
    if (endpoint.includes('/minifigs')) {
      return this.getMockMinifigures(params?.search) as T;
    }
    
    throw new Error('Bricklink API not fully implemented - OAuth 1.0a required');
  }

  private getMockMinifigures(query?: string): { data: LegoMinifigure[] } {
    const mockMinifigs: LegoMinifigure[] = [
      {
        fig_num: 'sw0001',
        name: 'Luke Skywalker (Tatooine)',
        set_num: '7110-1',
        set_name: 'Landspeeder',
        num_parts: 4,
        fig_img_url: 'https://img.bricklink.com/ItemImage/MN/0/sw0001.png',
        year: 1999,
      },
      {
        fig_num: 'sw0002',
        name: 'Princess Leia (White Dress)',
        set_num: '7190-1',
        set_name: 'Millennium Falcon',
        num_parts: 4,
        fig_img_url: 'https://img.bricklink.com/ItemImage/MN/0/sw0002.png',
        year: 2000,
      },
      {
        fig_num: 'hp001',
        name: 'Harry Potter (Gryffindor Robe)',
        set_num: '4708-1',
        set_name: 'Hogwarts Express',
        num_parts: 4,
        fig_img_url: 'https://img.bricklink.com/ItemImage/MN/0/hp001.png',
        year: 2001,
      },
    ];

    if (query) {
      const filtered = mockMinifigs.filter(fig => 
        fig.name.toLowerCase().includes(query.toLowerCase()) ||
        fig.fig_num.toLowerCase().includes(query.toLowerCase())
      );
      return { data: filtered };
    }

    return { data: mockMinifigs };
  }

  // Search for minifigures
  async searchMinifigs(query?: string) {
    try {
      return await this.makeRequest('/minifigs', query ? { search: query } : undefined);
    } catch (error) {
      console.error('Error searching Bricklink minifigures:', error);
      // Return mock data as fallback
      return this.getMockMinifigures(query);
    }
  }

  // Get specific minifigure details
  async getMinifig(figNum: string) {
    try {
      return await this.makeRequest(`/minifigs/${figNum}`);
    } catch (error) {
      console.error(`Error fetching Bricklink minifigure ${figNum}:`, error);
      return null;
    }
  }

  // Get minifigure price guide
  async getMinifigPriceGuide(figNum: string) {
    try {
      return await this.makeRequest(`/minifigs/${figNum}/price`);
    } catch (error) {
      console.error(`Error fetching price guide for ${figNum}:`, error);
      return null;
    }
  }

  // Check if API credentials are configured
  isConfigured(): boolean {
    return !!(CONSUMER_KEY && CONSUMER_SECRET && TOKEN && TOKEN_SECRET);
  }
}

export const bricklinkService = new BricklinkService();