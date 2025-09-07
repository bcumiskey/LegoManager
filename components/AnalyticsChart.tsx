import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { TrendingUp, TrendingDown, DollarSign, Package } from 'lucide-react-native';

const { width: screenWidth } = Dimensions.get('window');

interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

interface AnalyticsChartProps {
  title: string;
  data: ChartDataPoint[];
  type: 'bar' | 'line' | 'pie';
  showTrend?: boolean;
  prefix?: string;
  suffix?: string;
}

export default function AnalyticsChart({ 
  title, 
  data, 
  type, 
  showTrend = false, 
  prefix = '', 
  suffix = '' 
}: AnalyticsChartProps) {
  const maxValue = Math.max(...data.map(d => d.value));
  const chartWidth = screenWidth - 80;

  const renderBarChart = () => (
    <View style={styles.barChart}>
      {data.map((item, index) => (
        <View key={index} style={styles.barContainer}>
          <View style={styles.barWrapper}>
            <View 
              style={[
                styles.bar, 
                { 
                  height: maxValue > 0 ? (item.value / maxValue) * 120 : 0,
                  backgroundColor: item.color || '#2563eb'
                }
              ]} 
            />
          </View>
          <Text style={styles.barLabel} numberOfLines={1}>
            {item.label}
          </Text>
          <Text style={styles.barValue}>
            {prefix}{item.value.toLocaleString()}{suffix}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderLineChart = () => {
    const points = data.map((item, index) => ({
      x: (index / (data.length - 1)) * chartWidth,
      y: maxValue > 0 ? 120 - (item.value / maxValue) * 120 : 120
    }));

    return (
      <View style={styles.lineChart}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={[styles.lineContainer, { width: Math.max(chartWidth, data.length * 60) }]}>
            {/* Grid lines */}
            {[0, 1, 2, 3, 4].map(i => (
              <View 
                key={i} 
                style={[
                  styles.gridLine, 
                  { top: (i / 4) * 120 }
                ]} 
              />
            ))}
            
            {/* Data points */}
            {points.map((point, index) => (
              <View key={index}>
                <View 
                  style={[
                    styles.dataPoint, 
                    { 
                      left: point.x - 4, 
                      top: point.y - 4,
                      backgroundColor: data[index].color || '#2563eb'
                    }
                  ]} 
                />
                <Text 
                  style={[
                    styles.lineLabel, 
                    { left: point.x - 30, top: 130 }
                  ]}
                  numberOfLines={1}
                >
                  {data[index].label}
                </Text>
              </View>
            ))}
            
            {/* Connect points with lines */}
            {points.map((point, index) => {
              if (index === points.length - 1) return null;
              const nextPoint = points[index + 1];
              const length = Math.sqrt(
                Math.pow(nextPoint.x - point.x, 2) + Math.pow(nextPoint.y - point.y, 2)
              );
              const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * 180 / Math.PI;
              
              return (
                <View
                  key={`line-${index}`}
                  style={[
                    styles.connectingLine,
                    {
                      left: point.x,
                      top: point.y,
                      width: length,
                      transform: [{ rotate: `${angle}deg` }]
                    }
                  ]}
                />
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderPieChart = () => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = 0;
    
    return (
      <View style={styles.pieChart}>
        <View style={styles.pieContainer}>
          {data.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            const angle = (item.value / total) * 360;
            const color = item.color || `hsl(${(index * 360) / data.length}, 70%, 50%)`;
            
            currentAngle += angle;
            
            return (
              <View key={index} style={styles.pieSlice}>
                {/* This would need a proper pie chart library for production */}
                <View 
                  style={[
                    styles.pieSegment,
                    { backgroundColor: color }
                  ]}
                />
              </View>
            );
          })}
        </View>
        <View style={styles.pieLegend}>
          {data.map((item, index) => (
            <View key={index} style={styles.legendItem}>
              <View 
                style={[
                  styles.legendColor,
                  { backgroundColor: item.color || `hsl(${(index * 360) / data.length}, 70%, 50%)` }
                ]} 
              />
              <Text style={styles.legendText} numberOfLines={1}>
                {item.label}: {prefix}{item.value.toLocaleString()}{suffix}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const calculateTrend = () => {
    if (data.length < 2) return null;
    const first = data[0].value;
    const last = data[data.length - 1].value;
    const change = last - first;
    const percentage = first > 0 ? (change / first) * 100 : 0;
    
    return {
      direction: change >= 0 ? 'up' : 'down',
      percentage: Math.abs(percentage),
      change: Math.abs(change)
    };
  };

  const trend = showTrend ? calculateTrend() : null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {trend && (
          <View style={styles.trendContainer}>
            {trend.direction === 'up' ? (
              <TrendingUp size={16} color="#10b981" />
            ) : (
              <TrendingDown size={16} color="#ef4444" />
            )}
            <Text style={[
              styles.trendText,
              { color: trend.direction === 'up' ? '#10b981' : '#ef4444' }
            ]}>
              {trend.percentage.toFixed(1)}%
            </Text>
          </View>
        )}
      </View>
      
      <View style={styles.chartContainer}>
        {type === 'bar' && renderBarChart()}
        {type === 'line' && renderLineChart()}
        {type === 'pie' && renderPieChart()}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  chartContainer: {
    minHeight: 150,
  },
  
  // Bar Chart Styles
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 160,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
    maxWidth: 60,
  },
  barWrapper: {
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
  },
  bar: {
    width: '80%',
    borderRadius: 4,
    minHeight: 2,
  },
  barLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  barValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
    marginTop: 2,
    textAlign: 'center',
  },
  
  // Line Chart Styles
  lineChart: {
    height: 160,
  },
  lineContainer: {
    height: 160,
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#f3f4f6',
  },
  dataPoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  lineLabel: {
    position: 'absolute',
    fontSize: 10,
    color: '#6b7280',
    width: 60,
    textAlign: 'center',
  },
  connectingLine: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#2563eb',
    transformOrigin: '0 50%',
  },
  
  // Pie Chart Styles
  pieChart: {
    alignItems: 'center',
  },
  pieContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f3f4f6',
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pieSlice: {
    position: 'absolute',
  },
  pieSegment: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  pieLegend: {
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#374151',
    flex: 1,
  },
});