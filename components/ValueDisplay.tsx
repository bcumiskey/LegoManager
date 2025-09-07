import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendingUp, TrendingDown, Minus, DollarSign } from 'lucide-react-native';

interface ValueDisplayProps {
  currentValue?: number;
  purchasePrice?: number;
  trend?: 'UP' | 'DOWN' | 'STABLE';
  showProfit?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export default function ValueDisplay({ 
  currentValue, 
  purchasePrice, 
  trend, 
  showProfit = true,
  size = 'medium' 
}: ValueDisplayProps) {
  const profit = currentValue && purchasePrice ? currentValue - purchasePrice : 0;
  const profitPercentage = purchasePrice && purchasePrice > 0 ? (profit / purchasePrice) * 100 : 0;

  const getTrendIcon = () => {
    switch (trend) {
      case 'UP':
        return <TrendingUp size={16} color="#10b981" />;
      case 'DOWN':
        return <TrendingDown size={16} color="#ef4444" />;
      case 'STABLE':
        return <Minus size={16} color="#6b7280" />;
      default:
        return null;
    }
  };

  const getProfitColor = () => {
    if (profit > 0) return '#10b981';
    if (profit < 0) return '#ef4444';
    return '#6b7280';
  };

  const getTextSize = () => {
    switch (size) {
      case 'small':
        return { value: 14, label: 12 };
      case 'large':
        return { value: 20, label: 14 };
      default:
        return { value: 16, label: 12 };
    }
  };

  const textSizes = getTextSize();

  return (
    <View style={styles.container}>
      {currentValue !== undefined && (
        <View style={styles.valueRow}>
          <DollarSign size={textSizes.value} color="#2563eb" />
          <Text style={[styles.valueText, { fontSize: textSizes.value }]}>
            ${currentValue.toFixed(2)}
          </Text>
          {getTrendIcon()}
        </View>
      )}
      
      {showProfit && purchasePrice !== undefined && currentValue !== undefined && (
        <View style={styles.profitRow}>
          <Text style={[styles.profitText, { 
            color: getProfitColor(),
            fontSize: textSizes.label 
          }]}>
            {profit >= 0 ? '+' : ''}${profit.toFixed(2)} ({profitPercentage.toFixed(1)}%)
          </Text>
        </View>
      )}
      
      {purchasePrice !== undefined && (
        <Text style={[styles.purchaseText, { fontSize: textSizes.label }]}>
          Paid: ${purchasePrice.toFixed(2)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  valueText: {
    fontWeight: '600',
    color: '#111827',
    marginLeft: 4,
    marginRight: 4,
  },
  profitRow: {
    marginBottom: 2,
  },
  profitText: {
    fontWeight: '500',
  },
  purchaseText: {
    color: '#6b7280',
  },
});