import { CollectionSet, CollectionMoc, CollectionMinifigure, PartInventory, SalesTransaction, CollectionAnalytics, PortfolioMetrics, MarketTrend, PriceHistoryPoint } from '@/types/lego';
import { storageService } from './storage';
import { brickEconomyService } from './brickeconomy';

class AnalyticsService {
  // Generate comprehensive collection analytics
  async generateCollectionAnalytics(): Promise<CollectionAnalytics> {
    const [sets, mocs, minifigures, parts, transactions] = await Promise.all([
      storageService.getCollectionSets(),
      storageService.getCollectionMocs(),
      storageService.getCollectionMinifigures(),
      storageService.getPartInventory(),
      storageService.getSalesTransactions()
    ]);

    const totalValue = sets.reduce((sum, set) => sum + (set.current_value || 0), 0);
    const totalCost = sets.reduce((sum, set) => sum + (set.purchase_price || 0), 0);

    // Theme analysis
    const themeStats = this.analyzeThemes(sets);
    
    // Timeline analysis
    const timeline = this.generateAcquisitionTimeline(sets);
    
    // Market trends analysis
    const marketTrends = await this.analyzeMarketTrends(sets);
    
    // Investment performance
    const investmentPerformance = this.calculateInvestmentPerformance(sets, transactions);
    
    // Monthly summary
    const monthlySummary = this.generateMonthlySummary(sets, transactions);

    return {
      total_sets: sets.length,
      total_parts: parts.reduce((sum, part) => sum + part.quantity, 0),
      total_value: totalValue,
      total_cost: totalCost,
      profit_loss: totalValue - totalCost,
      top_themes: themeStats,
      acquisition_timeline: timeline,
      completion_stats: {
        complete: sets.filter(s => s.completeness_percentage === 100).length,
        incomplete: sets.filter(s => s.completeness_percentage < 100).length,
        nisb: sets.filter(s => s.status === 'NISB').length,
      },
      market_trends: marketTrends,
      investment_performance: investmentPerformance,
      monthly_summary: monthlySummary
    };
  }

  // Analyze themes in collection
  private analyzeThemes(sets: CollectionSet[]) {
    const themeMap = new Map<string, { count: number; value: number }>();
    
    sets.forEach(set => {
      const theme = set.set_data.theme_id?.toString() || 'Unknown';
      const existing = themeMap.get(theme) || { count: 0, value: 0 };
      themeMap.set(theme, {
        count: existing.count + 1,
        value: existing.value + (set.current_value || 0)
      });
    });

    return Array.from(themeMap.entries())
      .map(([theme, stats]) => ({ theme, ...stats }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }

  // Generate acquisition timeline
  private generateAcquisitionTimeline(sets: CollectionSet[]) {
    const timelineMap = new Map<string, { sets_added: number; value_added: number }>();
    
    sets.forEach(set => {
      if (set.purchase_date) {
        const month = new Date(set.purchase_date).toISOString().substring(0, 7);
        const existing = timelineMap.get(month) || { sets_added: 0, value_added: 0 };
        timelineMap.set(month, {
          sets_added: existing.sets_added + 1,
          value_added: existing.value_added + (set.purchase_price || 0)
        });
      }
    });

    return Array.from(timelineMap.entries())
      .map(([date, stats]) => ({ date, ...stats }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  // Analyze market trends
  private async analyzeMarketTrends(sets: CollectionSet[]) {
    const setNums = sets.map(s => s.set_num);
    const trends = await brickEconomyService.getMarketTrends(setNums);
    
    // Analyze hot themes based on price trends
    const themePerformance = new Map<string, number[]>();
    sets.forEach(set => {
      const theme = set.set_data.theme_id?.toString() || 'Unknown';
      const roi = set.current_value && set.purchase_price 
        ? ((set.current_value - set.purchase_price) / set.purchase_price) * 100 
        : 0;
      
      if (!themePerformance.has(theme)) {
        themePerformance.set(theme, []);
      }
      themePerformance.get(theme)!.push(roi);
    });

    const hotThemes = Array.from(themePerformance.entries())
      .map(([theme, rois]) => ({
        theme,
        growth_rate: rois.reduce((sum, roi) => sum + roi, 0) / rois.length
      }))
      .sort((a, b) => b.growth_rate - a.growth_rate)
      .slice(0, 5);

    return {
      trending_up: trends.increasing,
      trending_down: trends.decreasing,
      stable: trends.stable,
      hot_themes: hotThemes
    };
  }

  // Calculate investment performance
  private calculateInvestmentPerformance(sets: CollectionSet[], transactions: SalesTransaction[]) {
    const performers = sets
      .filter(set => set.purchase_price && set.current_value)
      .map(set => {
        const profit = set.current_value! - set.purchase_price!;
        const roi_percentage = (profit / set.purchase_price!) * 100;
        return {
          set_num: set.set_num,
          roi_percentage,
          profit
        };
      })
      .sort((a, b) => b.roi_percentage - a.roi_percentage);

    const averageRoi = performers.length > 0 
      ? performers.reduce((sum, p) => sum + p.roi_percentage, 0) / performers.length 
      : 0;

    return {
      best_performers: performers.slice(0, 5),
      worst_performers: performers.slice(-5).reverse(),
      average_roi: averageRoi
    };
  }

  // Generate monthly summary
  private generateMonthlySummary(sets: CollectionSet[], transactions: SalesTransaction[]) {
    const monthlyMap = new Map<string, { acquisitions: number; spending: number; estimated_value_change: number }>();
    
    // Process acquisitions
    sets.forEach(set => {
      if (set.purchase_date) {
        const month = new Date(set.purchase_date).toISOString().substring(0, 7);
        const existing = monthlyMap.get(month) || { acquisitions: 0, spending: 0, estimated_value_change: 0 };
        monthlyMap.set(month, {
          ...existing,
          acquisitions: existing.acquisitions + 1,
          spending: existing.spending + (set.purchase_price || 0)
        });
      }
    });

    // Process transactions
    transactions.forEach(transaction => {
      const month = new Date(transaction.transaction_date).toISOString().substring(0, 7);
      const existing = monthlyMap.get(month) || { acquisitions: 0, spending: 0, estimated_value_change: 0 };
      
      const valueChange = transaction.transaction_type === 'SALE' 
        ? transaction.net_amount 
        : -transaction.total_amount;
      
      monthlyMap.set(month, {
        ...existing,
        estimated_value_change: existing.estimated_value_change + valueChange
      });
    });

    return Array.from(monthlyMap.entries())
      .map(([month, stats]) => ({ month, ...stats }))
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, 12);
  }

  // Calculate portfolio metrics
  async calculatePortfolioMetrics(): Promise<PortfolioMetrics> {
    const [sets, transactions] = await Promise.all([
      storageService.getCollectionSets(),
      storageService.getSalesTransactions()
    ]);

    const totalInvested = sets.reduce((sum, set) => sum + (set.purchase_price || 0), 0);
    const currentValue = sets.reduce((sum, set) => sum + (set.current_value || 0), 0);
    const unrealizedGains = currentValue - totalInvested;
    
    const realizedGains = transactions
      .filter(t => t.transaction_type === 'SALE')
      .reduce((sum, t) => sum + (t.net_amount - (t.unit_price * t.quantity)), 0);

    const totalReturn = unrealizedGains + realizedGains;
    const roiPercentage = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;

    // Theme performance analysis
    const themePerformance = this.analyzeThemePerformance(sets);
    const bestTheme = themePerformance[0]?.theme || 'N/A';
    const worstTheme = themePerformance[themePerformance.length - 1]?.theme || 'N/A';

    // Diversification score (simplified)
    const uniqueThemes = new Set(sets.map(s => s.set_data.theme_id)).size;
    const diversificationScore = Math.min(uniqueThemes / 10, 1) * 100;

    return {
      total_invested: totalInvested,
      current_value: currentValue,
      unrealized_gains: unrealizedGains,
      realized_gains: realizedGains,
      total_return: totalReturn,
      roi_percentage: roiPercentage,
      best_performing_theme: bestTheme,
      worst_performing_theme: worstTheme,
      diversification_score: diversificationScore
    };
  }

  private analyzeThemePerformance(sets: CollectionSet[]) {
    const themeMap = new Map<string, { invested: number; value: number }>();
    
    sets.forEach(set => {
      const theme = set.set_data.theme_id?.toString() || 'Unknown';
      const existing = themeMap.get(theme) || { invested: 0, value: 0 };
      themeMap.set(theme, {
        invested: existing.invested + (set.purchase_price || 0),
        value: existing.value + (set.current_value || 0)
      });
    });

    return Array.from(themeMap.entries())
      .map(([theme, stats]) => ({
        theme,
        roi: stats.invested > 0 ? ((stats.value - stats.invested) / stats.invested) * 100 : 0
      }))
      .sort((a, b) => b.roi - a.roi);
  }

  // Generate price history for a specific item
  async generatePriceHistory(itemNum: string, itemType: 'SET' | 'PART' | 'MINIFIG'): Promise<PriceHistoryPoint[]> {
    // This would integrate with multiple price sources
    const history: PriceHistoryPoint[] = [];
    
    try {
      if (itemType === 'SET') {
        const brickEconomyHistory = await brickEconomyService.getPriceHistory(itemNum);
        if (brickEconomyHistory) {
          history.push(...brickEconomyHistory.map((point: any) => ({
            date: point.date,
            price: point.avg_price,
            volume: point.quantity,
            source: 'BRICKECONOMY' as const
          })));
        }
      }
    } catch (error) {
      console.error('Error fetching price history:', error);
    }

    return history.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  // Predict future value based on historical trends
  predictFutureValue(priceHistory: PriceHistoryPoint[], monthsAhead: number = 6): number {
    if (priceHistory.length < 2) return 0;

    // Simple linear regression for trend prediction
    const points = priceHistory.map((point, index) => ({
      x: index,
      y: point.price
    }));

    const n = points.length;
    const sumX = points.reduce((sum, point) => sum + point.x, 0);
    const sumY = points.reduce((sum, point) => sum + point.y, 0);
    const sumXY = points.reduce((sum, point) => sum + (point.x * point.y), 0);
    const sumXX = points.reduce((sum, point) => sum + (point.x * point.x), 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Predict value at future point
    const futureX = n + monthsAhead;
    return slope * futureX + intercept;
  }
}

export const analyticsService = new AnalyticsService();