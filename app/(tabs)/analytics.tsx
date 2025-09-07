import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { ChartBar as BarChart3, TrendingUp, DollarSign, Package, Calendar, ChartPie as PieChart } from 'lucide-react-native';
import { CollectionAnalytics, PortfolioMetrics } from '@/types/lego';
import { analyticsService } from '@/services/analytics';
import AnalyticsChart from '@/components/AnalyticsChart';
import PortfolioSummary from '@/components/PortfolioSummary';

export default function AnalyticsScreen() {
  const [analytics, setAnalytics] = useState<CollectionAnalytics | null>(null);
  const [portfolioMetrics, setPortfolioMetrics] = useState<PortfolioMetrics | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'3M' | '6M' | '1Y' | 'ALL'>('6M');

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [analyticsData, portfolioData] = await Promise.all([
        analyticsService.generateCollectionAnalytics(),
        analyticsService.calculatePortfolioMetrics()
      ]);
      
      setAnalytics(analyticsData);
      setPortfolioMetrics(portfolioData);
    } catch (error) {
      console.error('Error loading analytics:', error);
      Alert.alert('Error', 'Failed to load analytics data');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  const getTimelineData = () => {
    if (!analytics) return [];
    
    const timeline = analytics.acquisition_timeline;
    const now = new Date();
    const cutoffDate = new Date();
    
    switch (selectedTimeframe) {
      case '3M':
        cutoffDate.setMonth(now.getMonth() - 3);
        break;
      case '6M':
        cutoffDate.setMonth(now.getMonth() - 6);
        break;
      case '1Y':
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        cutoffDate.setFullYear(2000); // Show all data
    }
    
    return timeline
      .filter(point => new Date(point.date) >= cutoffDate)
      .map(point => ({
        label: new Date(point.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        value: point.value_added,
        color: '#2563eb'
      }));
  };

  const getThemeData = () => {
    if (!analytics) return [];
    
    return analytics.top_themes.slice(0, 6).map((theme, index) => ({
      label: `Theme ${theme.theme}`,
      value: theme.value,
      color: `hsl(${(index * 60) % 360}, 70%, 50%)`
    }));
  };

  const getInvestmentData = () => {
    if (!analytics) return [];
    
    return analytics.investment_performance.best_performers.slice(0, 5).map((performer, index) => ({
      label: performer.set_num,
      value: performer.roi_percentage,
      color: performer.roi_percentage > 0 ? '#10b981' : '#ef4444'
    }));
  };

  const getMonthlySpendingData = () => {
    if (!analytics) return [];
    
    return analytics.monthly_summary.slice(0, 6).reverse().map(month => ({
      label: new Date(month.month).toLocaleDateString('en-US', { month: 'short' }),
      value: month.spending,
      color: '#8b5cf6'
    }));
  };

  if (!analytics || !portfolioMetrics) {
    return (
      <View style={styles.loadingContainer}>
        <Package size={48} color="#9ca3af" />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
          <TrendingUp size={20} color="#2563eb" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Portfolio Summary */}
        <PortfolioSummary metrics={portfolioMetrics} />

        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <View style={styles.statCard}>
            <Package size={24} color="#2563eb" />
            <Text style={styles.statValue}>{analytics.total_sets}</Text>
            <Text style={styles.statLabel}>Total Sets</Text>
          </View>
          
          <View style={styles.statCard}>
            <DollarSign size={24} color="#10b981" />
            <Text style={styles.statValue}>${analytics.total_value.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Collection Value</Text>
          </View>
          
          <View style={styles.statCard}>
            <TrendingUp size={24} color={analytics.profit_loss >= 0 ? '#10b981' : '#ef4444'} />
            <Text style={[
              styles.statValue,
              { color: analytics.profit_loss >= 0 ? '#10b981' : '#ef4444' }
            ]}>
              ${analytics.profit_loss.toFixed(0)}
            </Text>
            <Text style={styles.statLabel}>Profit/Loss</Text>
          </View>
        </View>

        {/* Timeframe Selector */}
        <View style={styles.timeframeSelector}>
          {(['3M', '6M', '1Y', 'ALL'] as const).map(timeframe => (
            <TouchableOpacity
              key={timeframe}
              style={[
                styles.timeframeButton,
                selectedTimeframe === timeframe && styles.timeframeButtonActive
              ]}
              onPress={() => setSelectedTimeframe(timeframe)}
            >
              <Text style={[
                styles.timeframeButtonText,
                selectedTimeframe === timeframe && styles.timeframeButtonTextActive
              ]}>
                {timeframe}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Acquisition Timeline */}
        <AnalyticsChart
          title="Acquisition Timeline"
          data={getTimelineData()}
          type="line"
          showTrend={true}
          prefix="$"
        />

        {/* Theme Distribution */}
        <AnalyticsChart
          title="Collection by Theme"
          data={getThemeData()}
          type="pie"
          prefix="$"
        />

        {/* Top Performers */}
        <AnalyticsChart
          title="Best Performing Sets"
          data={getInvestmentData()}
          type="bar"
          suffix="%"
        />

        {/* Monthly Spending */}
        <AnalyticsChart
          title="Monthly Spending"
          data={getMonthlySpendingData()}
          type="bar"
          prefix="$"
        />

        {/* Market Trends Summary */}
        <View style={styles.trendsCard}>
          <Text style={styles.trendsTitle}>Market Trends</Text>
          <View style={styles.trendsGrid}>
            <View style={styles.trendItem}>
              <TrendingUp size={20} color="#10b981" />
              <Text style={styles.trendValue}>{analytics.market_trends.trending_up}</Text>
              <Text style={styles.trendLabel}>Trending Up</Text>
            </View>
            
            <View style={styles.trendItem}>
              <TrendingUp size={20} color="#ef4444" style={{ transform: [{ rotate: '180deg' }] }} />
              <Text style={styles.trendValue}>{analytics.market_trends.trending_down}</Text>
              <Text style={styles.trendLabel}>Trending Down</Text>
            </View>
            
            <View style={styles.trendItem}>
              <Package size={20} color="#6b7280" />
              <Text style={styles.trendValue}>{analytics.market_trends.stable}</Text>
              <Text style={styles.trendLabel}>Stable</Text>
            </View>
          </View>
          
          {analytics.market_trends.hot_themes.length > 0 && (
            <View style={styles.hotThemes}>
              <Text style={styles.hotThemesTitle}>Hot Themes</Text>
              {analytics.market_trends.hot_themes.slice(0, 3).map((theme, index) => (
                <View key={index} style={styles.hotThemeItem}>
                  <Text style={styles.hotThemeName}>Theme {theme.theme}</Text>
                  <Text style={[
                    styles.hotThemeGrowth,
                    { color: theme.growth_rate >= 0 ? '#10b981' : '#ef4444' }
                  ]}>
                    {theme.growth_rate >= 0 ? '+' : ''}{theme.growth_rate.toFixed(1)}%
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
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
    backgroundColor: '#667eea',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#667eea',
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
  refreshButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 16,
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  timeframeSelector: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 4,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  timeframeButtonActive: {
    backgroundColor: '#2563eb',
  },
  timeframeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  timeframeButtonTextActive: {
    color: '#ffffff',
  },
  trendsCard: {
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
  trendsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  trendsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  trendItem: {
    alignItems: 'center',
    flex: 1,
  },
  trendValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
    marginBottom: 4,
  },
  trendLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  hotThemes: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
  },
  hotThemesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  hotThemeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  hotThemeName: {
    fontSize: 14,
    color: '#111827',
  },
  hotThemeGrowth: {
    fontSize: 14,
    fontWeight: '600',
  },
});