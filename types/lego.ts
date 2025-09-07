// Core LEGO data types based on Rebrickable API structure
export interface LegoSet {
  set_num: string;
  name: string;
  year: number;
  theme_id: number;
  num_parts: number;
  set_img_url?: string;
  set_url?: string;
  // BrickEconomy value data
  current_value?: number;
  avg_price?: number;
  price_trend?: 'UP' | 'DOWN' | 'STABLE';
  last_sold_price?: number;
  market_value?: number;
}

export interface LegoPart {
  part_num: string;
  name: string;
  part_cat_id: number;
  part_url?: string;
  part_img_url?: string;
  prints?: string[];
  molds?: string[];
  alternates?: string[];
}

export interface LegoColor {
  id: number;
  name: string;
  rgb: string;
  is_trans: boolean;
}

export interface SetInventory {
  id: number;
  inv_part_id: number;
  part: LegoPart;
  color: LegoColor;
  quantity: number;
  is_spare: boolean;
  element_id?: string;
  num_sets: number;
}

export interface Theme {
  id: number;
  parent_id?: number;
  name: string;
}

// MOC (My Own Creation) types
export interface LegoMoc {
  moc_num: string;
  name: string;
  designer_name: string;
  designer_url?: string;
  num_parts: number;
  difficulty?: string;
  moc_img_url?: string;
  moc_url?: string;
  theme_id?: number;
  year?: number;
  tags?: string[];
  description?: string;
}

export interface MocInventoryPart {
  id: number;
  inv_part_id: number;
  part: LegoPart;
  color: LegoColor;
  quantity: number;
  is_spare: boolean;
  element_id?: string;
}

// Collection management types
export interface CollectionSet {
  id: string;
  set_num: string;
  set_data: LegoSet;
  status: 'NISB' | 'COMPLETE_WITH_BOX' | 'COMPLETE_NO_BOX' | 'INCOMPLETE' | 'PARTS_ONLY';
  completeness_percentage: number;
  has_original_box: boolean;
  has_instructions: boolean;
  instructions_url?: string;
  instructions_local_path?: string;
  storage_location?: string;
  display_location?: string;
  purchase_date?: string;
  purchase_price?: number;
  current_value?: number;
  estimated_selling_price?: number;
  condition_notes?: string;
  images?: string[];
  notes?: string;
  custom_fields?: Record<string, any>;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface CollectionMoc {
  id: string;
  moc_num: string;
  moc_data: LegoMoc;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD';
  completion_percentage: number;
  parts_owned: number;
  parts_needed: number;
  estimated_cost: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  instructions_url?: string;
  instructions_local_path?: string;
  notes?: string;
  images?: string[];
  custom_fields?: Record<string, any>;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface PartInventory {
  id: string;
  part_num: string;
  color_id: number;
  quantity: number;
  storage_location: string;
  condition: 'NEW' | 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  images?: string[];
  estimated_value_per_piece?: number;
  notes?: string;
  custom_fields?: Record<string, any>;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface SetCompletion {
  id: string;
  collection_set_id: string;
  part_num: string;
  color_id: number;
  required_quantity: number;
  owned_quantity: number;
  is_complete: boolean;
  updated_at: string;
}

export interface LotProcessing {
  id: string;
  name: string;
  status: 'SORTING' | 'IDENTIFYING' | 'COMPLETED';
  purchase_price?: number;
  estimated_value?: number;
  profit_potential?: number;
  lot_images?: string[];
  identified_pieces: IdentifiedPiece[];
  potential_sets: PotentialSet[];
  potential_mocs: PotentialMoc[];
  created_at: string;
  updated_at: string;
}

export interface IdentifiedPiece {
  part_num: string;
  color_id: number;
  quantity: number;
  confidence: number;
}

export interface PotentialSet {
  set_num: string;
  confidence_score: number;
  matching_pieces: number;
  total_pieces: number;
  unique_pieces_found: number;
  estimated_value?: number;
  condition_estimate?: 'NEW' | 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
}

export interface PotentialMoc {
  moc_num: string;
  confidence_score: number;
  matching_pieces: number;
  total_pieces: number;
  unique_pieces_found: number;
  estimated_cost?: number;
}

// Storage organization
export interface StorageLocation {
  id: string;
  name: string;
  type: 'DRAWER' | 'BIN' | 'SHELF' | 'BOX' | 'DISPLAY';
  parent_location_id?: string;
  description?: string;
  created_at: string;
}

// BrickEconomy API types
export interface BrickEconomyPriceData {
  item_no: string;
  item_type: 'SET' | 'PART';
  avg_price: number;
  qty_avg_price: number;
  unit_quantity: number;
  min_price: number;
  max_price: number;
  total_quantity: number;
  currency_code: string;
  new_or_used: 'N' | 'U';
}

export interface ValueAssessment {
  total_collection_value: number;
  total_purchase_cost: number;
  total_profit_potential: number;
  top_value_sets: CollectionSet[];
  undervalued_sets: CollectionSet[];
  price_trends: {
    increasing: number;
    decreasing: number;
    stable: number;
  };
}

// Wishlist types
export interface WishlistItem {
  id: string;
  type: 'SET' | 'MOC' | 'PART';
  item_num: string;
  item_data: LegoSet | LegoMoc | LegoPart;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  max_price?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Minifigure types
export interface LegoMinifigure {
  fig_num: string;
  name: string;
  set_num?: string;
  set_name?: string;
  num_parts: number;
  fig_img_url?: string;
  fig_url?: string;
  year?: number;
  theme_id?: number;
}

export interface CollectionMinifigure {
  id: string;
  fig_num: string;
  minifig_data: LegoMinifigure;
  status: 'COMPLETE' | 'INCOMPLETE' | 'PARTS_ONLY';
  completeness_percentage: number;
  storage_location?: string;
  condition: 'NEW' | 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  images?: string[];
  purchase_date?: string;
  purchase_price?: number;
  current_value?: number;
  estimated_selling_price?: number;
  notes?: string;
  custom_fields?: Record<string, any>;
  tags?: string[];
  source: 'REBRICKABLE' | 'BRICKLINK' | 'MANUAL';
  created_at: string;
  updated_at: string;
}

// Custom field definitions
export interface CustomFieldDefinition {
  id: string;
  name: string;
  type: 'TEXT' | 'NUMBER' | 'DATE' | 'BOOLEAN' | 'SELECT' | 'MULTISELECT';
  options?: string[]; // For SELECT and MULTISELECT types
  required: boolean;
  applies_to: ('SETS' | 'MOCS' | 'MINIFIGURES' | 'PARTS')[];
  default_value?: any;
  description?: string;
  created_at: string;
  updated_at: string;
}

// Building instructions types
export interface BuildingInstruction {
  id: string;
  item_type: 'SET' | 'MOC';
  item_num: string;
  title: string;
  url?: string;
  local_path?: string;
  file_type: 'PDF' | 'IMAGE' | 'LINK';
  page_count?: number;
  file_size?: number;
  language?: string;
  quality: 'OFFICIAL' | 'COMMUNITY' | 'CUSTOM';
  source: 'LEGO' | 'REBRICKABLE' | 'BRICKLINK' | 'MANUAL';
  created_at: string;
  updated_at: string;
}

// Analytics types
export interface CollectionAnalytics {
  total_sets: number;
  total_parts: number;
  total_value: number;
  total_cost: number;
  profit_loss: number;
  top_themes: Array<{ theme: string; count: number; value: number }>;
  acquisition_timeline: Array<{ date: string; sets_added: number; value_added: number }>;
  completion_stats: {
    complete: number;
    incomplete: number;
    nisb: number;
  };
  market_trends: {
    trending_up: number;
    trending_down: number;
    stable: number;
    hot_themes: Array<{ theme: string; growth_rate: number }>;
  };
  investment_performance: {
    best_performers: Array<{ set_num: string; roi_percentage: number; profit: number }>;
    worst_performers: Array<{ set_num: string; roi_percentage: number; loss: number }>;
    average_roi: number;
  };
  monthly_summary: Array<{
    month: string;
    acquisitions: number;
    spending: number;
    estimated_value_change: number;
  }>;
}

// Price History and Market Data
export interface PriceHistoryPoint {
  date: string;
  price: number;
  volume?: number;
  source: 'BRICKECONOMY' | 'BRICKLINK' | 'MANUAL';
}

export interface MarketTrend {
  item_num: string;
  item_type: 'SET' | 'PART' | 'MINIFIG';
  trend_direction: 'UP' | 'DOWN' | 'STABLE';
  price_change_percentage: number;
  price_change_amount: number;
  confidence_score: number;
  last_updated: string;
}

// Sales Ledger for tracking transactions
export interface SalesTransaction {
  id: string;
  item_type: 'SET' | 'MOC' | 'MINIFIG' | 'PART';
  item_num: string;
  item_name: string;
  transaction_type: 'PURCHASE' | 'SALE';
  quantity: number;
  unit_price: number;
  total_amount: number;
  fees: number;
  net_amount: number;
  platform: 'BRICKLINK' | 'EBAY' | 'FACEBOOK' | 'LOCAL' | 'OTHER';
  transaction_date: string;
  notes?: string;
  images?: string[];
  created_at: string;
  updated_at: string;
}

// Marketplace Integration Types
export interface MarketplaceListing {
  id: string;
  item_type: 'SET' | 'MOC' | 'MINIFIG' | 'PART';
  item_num: string;
  item_data: LegoSet | LegoMoc | LegoMinifigure | LegoPart;
  collection_item_id: string;
  status: 'DRAFT' | 'ACTIVE' | 'SOLD' | 'CANCELLED' | 'EXPIRED';
  platforms: MarketplacePlatform[];
  listing_title: string;
  description: string;
  condition: 'NEW' | 'LIKE_NEW' | 'EXCELLENT' | 'GOOD' | 'ACCEPTABLE';
  completeness: 'COMPLETE' | 'INCOMPLETE' | 'PARTS_ONLY';
  has_box: boolean;
  has_instructions: boolean;
  asking_price: number;
  minimum_price?: number;
  auto_accept_price?: number;
  shipping_cost?: number;
  quantity: number;
  images: string[];
  tags: string[];
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

export interface MarketplacePlatform {
  platform: 'BRICKLINK' | 'EBAY' | 'FACEBOOK' | 'MERCARI' | 'LOCAL';
  listing_id?: string;
  listing_url?: string;
  status: 'PENDING' | 'ACTIVE' | 'SOLD' | 'ERROR';
  fees_percentage: number;
  last_sync: string;
  error_message?: string;
}

export interface ListingTemplate {
  id: string;
  name: string;
  item_type: 'SET' | 'MOC' | 'MINIFIG' | 'PART';
  title_template: string;
  description_template: string;
  default_platforms: string[];
  pricing_strategy: 'MARKET_PRICE' | 'COMPETITIVE' | 'PREMIUM' | 'QUICK_SALE';
  markup_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface PricingSuggestion {
  suggested_price: number;
  market_average: number;
  recent_sales: number[];
  confidence_score: number;
  strategy: 'MARKET_PRICE' | 'COMPETITIVE' | 'PREMIUM' | 'QUICK_SALE';
  reasoning: string;
  comparable_listings: ComparableListing[];
}

export interface ComparableListing {
  platform: string;
  price: number;
  condition: string;
  completeness: string;
  days_listed: number;
  seller_rating: number;
  url?: string;
}

export interface SalesMetrics {
  total_listings: number;
  active_listings: number;
  sold_listings: number;
  total_revenue: number;
  total_fees: number;
  net_profit: number;
  average_sale_time: number;
  conversion_rate: number;
  top_selling_themes: Array<{ theme: string; sales: number; revenue: number }>;
  platform_performance: Array<{ platform: string; sales: number; revenue: number; fees: number }>;
}

// Portfolio Performance Metrics
export interface PortfolioMetrics {
  total_invested: number;
  current_value: number;
  unrealized_gains: number;
  realized_gains: number;
  total_return: number;
  roi_percentage: number;
  best_performing_theme: string;
  worst_performing_theme: string;
  diversification_score: number;
}