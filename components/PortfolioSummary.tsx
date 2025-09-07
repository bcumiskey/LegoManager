import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendingUp, TrendingDown, DollarSign, Target, ChartPie as PieChart, Award } from 'lucide-react-native';
import { PortfolioMetrics } from '@/types/lego';

interface PortfolioSummaryProps {
  metrics: PortfolioMetrics;
}

export default function PortfolioSummary({ metrics }: PortfolioSummaryProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(1)}%`;
  };

  const getROIColor = (roi: number) => {
    if (roi > 10) return '#10b981'; // Green for good returns
    if (roi > 0) return '#3b82f6';  // Blue for positive
    if (roi > -10) return '#f59e0b'; // Orange for small losses
    return '#ef4444'; // Red for significant losses
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Portfolio Performance</Text>
      
      {/* Main Metrics Row */}
      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <DollarSign size={20} color="#2563eb" />
          <Text style={styles.metricValue}>{formatCurrency(metrics.current_value)}</Text>
          <Text style={styles.metricLabel}>Current Value</Text>
        </View>
        
        <View style={styles.metricCard}>
          <TrendingUp size={20} color={getROIColor(metrics.roi_percentage)} />
          <Text style={[styles.metricValue, { color: getROIColor(metrics.roi_percentage) }]}>
            {formatPercentage(metrics.roi_percentage)}
          </Text>
          <Text style={styles.metricLabel}>Total ROI</Text>
        </View>
        
        <View style={styles.metricCard}>
          <Target size={20} color="#8b5cf6" />
          <Text style={styles.metricValue}>{metrics.diversification_score.toFixed(0)}</Text>
          <Text style={styles.metricLabel}>Diversification</Text>
        </View>
      </View>

      {/* Detailed Breakdown */}
      <View style={styles.breakdown}>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Total Invested</Text>
          <Text style={styles.breakdownValue}>{formatCurrency(metrics.total_invested)}</Text>
        </View>
        
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Unrealized Gains</Text>
          <Text style={[
            styles.breakdownValue,
            { color: metrics.unrealized_gains >= 0 ? '#10b981' : '#ef4444' }
          ]}>
            {formatCurrency(metrics.unrealized_gains)}
          </Text>
        </View>
        
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Realized Gains</Text>
          <Text style={[
            styles.breakdownValue,
            { color: metrics.realized_gains >= 0 ? '#10b981' : '#ef4444' }
          ]}>
            {formatCurrency(metrics.realized_gains)}
          </Text>
        </View>
        
        <View style={[styles.breakdownRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total Return</Text>
          <Text style={[
            styles.totalValue,
            { color: metrics.total_return >= 0 ? '#10b981' : '#ef4444' }
          ]}>
            {formatCurrency(metrics.total_return)}
          </Text>
        </View>
      </View>

      {/* Theme Performance */}
      <View style={styles.themePerformance}>
        <Text style={styles.sectionTitle}>Theme Performance</Text>
        
        <View style={styles.themeRow}>
          <View style={styles.themeItem}>
            <Award size={16} color="#10b981" />
            <View style={styles.themeInfo}>
              <Text style={styles.themeLabel}>Best Performer</Text>
              <Text style={styles.themeValue}>{metrics.best_performing_theme}</Text>
            </View>
          </View>
          
          <View style={styles.themeItem}>
            <TrendingDown size={16} color="#ef4444" />
            <View style={styles.themeInfo}>
              <Text style={styles.themeLabel}>Needs Attention</Text>
              <Text style={styles.themeValue}>{metrics.worst_performing_theme}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  metricCard: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  breakdown: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
    marginBottom: 16,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  breakdownValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    marginTop: 8,
    paddingTop: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  themePerformance: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  themeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  themeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
  },
  themeInfo: {
    marginLeft: 8,
    flex: 1,
  },
  themeLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  themeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
});