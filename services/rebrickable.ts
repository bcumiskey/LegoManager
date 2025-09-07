// Rebrickable API service
const REBRICKABLE_BASE_URL = 'https://rebrickable.com/api/v3';
const REBRICKABLE_DOWNLOADS_URL = 'https://cdn.rebrickable.com/media/downloads';

// You'll need to get your API key from https://rebrickable.com/api/v3/docs/?key=
const API_KEY = process.env.EXPO_PUBLIC_REBRICKABLE_API_KEY || '';

interface CSVData {
  sets?: any[];
  parts?: any[];
  colors?: any[];
  themes?: any[];
  part_categories?: any[];
  lastUpdated?: string;
}

class RebrickableService {
  private csvData: CSVData = {};
  private csvLastFetched: Record<string, number> = {};
  private readonly CSV_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  private async makeRequest<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${REBRICKABLE_BASE_URL}${endpoint}`);
    
    // Add API key
    url.searchParams.append('key', API_KEY);
    
    // Add additional parameters
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`Rebrickable API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Download and parse CSV data for bulk operations
  private async downloadCSV(filename: string): Promise<any[]> {
    try {
      const response = await fetch(`${REBRICKABLE_DOWNLOADS_URL}/${filename}`);
      if (!response.ok) {
        throw new Error(`Failed to download ${filename}: ${response.status}`);
      }
      
      const csvText = await response.text();
      return this.parseCSV(csvText);
    } catch (error) {
      console.error(`Error downloading CSV ${filename}:`, error);
      return [];
    }
  }

  private parseCSV(csvText: string): any[] {
    const lines = csvText.split('\n');
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
    const data: any[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const values = this.parseCSVLine(line);
      if (values.length === headers.length) {
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index];
        });
        data.push(row);
      }
    }
    
    return data;
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }

  // Load bulk data from CSV (cached for 24 hours)
  private async loadCSVData(type: 'sets' | 'parts' | 'colors' | 'themes' | 'part_categories'): Promise<any[]> {
    const now = Date.now();
    const lastFetched = this.csvLastFetched[type] || 0;
    
    // Return cached data if still fresh
    if (this.csvData[type] && (now - lastFetched) < this.CSV_CACHE_DURATION) {
      return this.csvData[type]!;
    }
    
    // Download fresh data
    const filename = `${type}.csv.gz`;
    const data = await this.downloadCSV(filename);
    
    this.csvData[type] = data;
    this.csvLastFetched[type] = now;
    
    return data;
  }

  // Get all themes (from CSV for bulk data)
  async getAllThemes() {
    return this.loadCSVData('themes');
  }

  // Get all colors (from CSV for bulk data)
  async getAllColors() {
    return this.loadCSVData('colors');
  }

  // Get all part categories (from CSV for bulk data)
  async getAllPartCategories() {
    return this.loadCSVData('part_categories');
  }

  // Search sets locally first, then API if needed
  async searchSetsHybrid(query?: string, theme?: string, year?: string, limit: number = 100) {
    try {
      // For broad searches, use CSV data
      if (!query || query.length < 3) {
        const allSets = await this.loadCSVData('sets');
        let filtered = allSets;
        
        if (theme) {
          filtered = filtered.filter(set => set.theme_id === theme);
        }
        if (year) {
          filtered = filtered.filter(set => set.year === year);
        }
        if (query) {
          filtered = filtered.filter(set => 
            set.name.toLowerCase().includes(query.toLowerCase()) ||
            set.set_num.toLowerCase().includes(query.toLowerCase())
          );
        }
        
        return { results: filtered.slice(0, limit) };
      }
      
      // For specific searches, use API
      return this.searchSets(query, theme, year);
    } catch (error) {
      console.error('Error in hybrid set search:', error);
      // Fallback to API
      return this.searchSets(query, theme, year);
    }
  }

  // Search parts locally first, then API if needed
  async searchPartsHybrid(query?: string, category?: string, limit: number = 100) {
    try {
      // For broad searches, use CSV data
      if (!query || query.length < 3) {
        const allParts = await this.loadCSVData('parts');
        let filtered = allParts;
        
        if (category) {
          filtered = filtered.filter(part => part.part_cat_id === category);
        }
        if (query) {
          filtered = filtered.filter(part => 
            part.name.toLowerCase().includes(query.toLowerCase()) ||
            part.part_num.toLowerCase().includes(query.toLowerCase())
          );
        }
        
        return { results: filtered.slice(0, limit) };
      }
      
      // For specific searches, use API
      return this.searchParts(query, category);
    } catch (error) {
      console.error('Error in hybrid part search:', error);
      // Fallback to API
      return this.searchParts(query, category);
    }
  }

  // Get all LEGO themes
  async getThemes() {
    return this.makeRequest('/lego/themes/');
  }

  // Search for sets
  async searchSets(query?: string, theme?: string, year?: string) {
    const params: Record<string, string> = {};
    if (query) params.search = query;
    if (theme) params.theme_id = theme;
    if (year) params.year = year;
    
    return this.makeRequest('/lego/sets/', params);
  }

  // Get specific set details
  async getSet(setNum: string) {
    return this.makeRequest(`/lego/sets/${setNum}/`);
  }

  // Get set inventory (all parts in a set)
  async getSetInventory(setNum: string) {
    return this.makeRequest(`/lego/sets/${setNum}/parts/`);
  }

  // Search for MOCs
  async searchMocs(query?: string, theme?: string, ordering?: string) {
    const params: Record<string, string> = {};
    if (query) params.search = query;
    if (theme) params.theme_id = theme;
    if (ordering) params.ordering = ordering;
    
    return this.makeRequest('/lego/mocs/', params);
  }

  // Get specific MOC details
  async getMoc(mocNum: string) {
    return this.makeRequest(`/lego/mocs/${mocNum}/`);
  }

  // Get MOC inventory (all parts in a MOC)
  async getMocInventory(mocNum: string) {
    return this.makeRequest(`/lego/mocs/${mocNum}/parts/`);
  }

  // Search for parts
  async searchParts(query?: string, category?: string) {
    const params: Record<string, string> = {};
    if (query) params.search = query;
    if (category) params.part_cat_id = category;
    
    return this.makeRequest('/lego/parts/', params);
  }

  // Get specific part details
  async getPart(partNum: string) {
    return this.makeRequest(`/lego/parts/${partNum}/`);
  }

  // Get all colors
  async getColors() {
    return this.makeRequest('/lego/colors/');
  }

  // Get sets that contain a specific part
  async getSetsContainingPart(partNum: string, colorId?: number) {
    const params: Record<string, string> = {};
    if (colorId) params.color_id = colorId.toString();
    
    return this.makeRequest(`/lego/parts/${partNum}/sets/`, params);
  }

  // Get part categories
  async getPartCategories() {
    return this.makeRequest('/lego/part_categories/');
  }

  // Search for minifigures
  async searchMinifigs(query?: string) {
    const params: Record<string, string> = {};
    if (query) params.search = query;
    
    return this.makeRequest('/lego/minifigs/', params);
  }

  // Get specific minifigure details
  async getMinifig(figNum: string) {
    return this.makeRequest(`/lego/minifigs/${figNum}/`);
  }

  // Get minifigure parts
  async getMinifigParts(figNum: string) {
    return this.makeRequest(`/lego/minifigs/${figNum}/parts/`);
  }

  // Get building instructions for a set
  async getSetInstructions(setNum: string) {
    try {
      return await this.makeRequest(`/lego/sets/${setNum}/instructions/`);
    } catch (error) {
      console.error(`Error fetching instructions for set ${setNum}:`, error);
      return null;
    }
  }

  // Get MOC instructions/files
  async getMocInstructions(mocNum: string) {
    try {
      return await this.makeRequest(`/lego/mocs/${mocNum}/files/`);
    } catch (error) {
      console.error(`Error fetching instructions for MOC ${mocNum}:`, error);
      return null;
    }
  }

  // Check part availability for a set or MOC
  async checkPartAvailability(requiredParts: Array<{part_num: string, color_id: number, quantity: number}>, inventory: any[]) {
    const availability = {
      available: 0,
      missing: 0,
      total: requiredParts.length,
      missingParts: [] as any[]
    };

    for (const required of requiredParts) {
      const owned = inventory.find(item => 
        item.part_num === required.part_num && 
        item.color_id === required.color_id
      );

      if (owned && owned.quantity >= required.quantity) {
        availability.available++;
      } else {
        availability.missing++;
        availability.missingParts.push({
          ...required,
          owned_quantity: owned?.quantity || 0,
          needed_quantity: required.quantity - (owned?.quantity || 0)
        });
      }
    }

    return availability;
  }

  // Clear CSV cache (useful for forcing refresh)
  clearCSVCache() {
    this.csvData = {};
    this.csvLastFetched = {};
  }

  // Get cache status for debugging
  getCSVCacheStatus() {
    const now = Date.now();
    const status: Record<string, any> = {};
    
    Object.keys(this.csvLastFetched).forEach(type => {
      const lastFetched = this.csvLastFetched[type];
      const age = now - lastFetched;
      const isExpired = age > this.CSV_CACHE_DURATION;
      
      status[type] = {
        cached: !!this.csvData[type as keyof CSVData],
        lastFetched: new Date(lastFetched).toISOString(),
        ageHours: Math.round(age / (60 * 60 * 1000)),
        expired: isExpired,
        recordCount: this.csvData[type as keyof CSVData]?.length || 0
      };
    });
    
    return status;
  }
}

export const rebrickableService = new RebrickableService();