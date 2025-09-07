import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { Package, TrendingUp, DollarSign, Star, Plus, ArrowRight, Sparkles } from 'lucide-react-native';
import { CollectionSet } from '@/types/lego';
import { storageService } from '@/services/storage';

const { width: screenWidth } = Dimensions.get('window');

export default function HomeScreen() {
  const [collectionSets, setCollectionSets] = useState<CollectionSet[]>([]);
  const [totalValue, setTotalValue] = useState<number>(0);
  const [totalCost, setTotalCost] = useState<number>(0);

  useEffect(() => {
    loadCollectionSets();
  }, []);

  const loadCollectionSets = async () => {
    try {
      const sets = await storageService.getCollectionSets();
      setCollectionSets(sets);
      
      const cost = sets.reduce((sum, set) => sum + (set.purchase_price || 0), 0);
      const value = sets.reduce((sum, set) => sum + (set.current_value || 0), 0);
      setTotalCost(cost);
      setTotalValue(value);
    } catch (error) {
      console.error('Error loading collection sets:', error);
    }
  };

  const profit = totalValue - totalCost;
  const profitPercentage = totalCost > 0 ? (profit / totalCost) * 100 : 0;

  const quickStats = [
    {
      title: 'Total Sets',
      value: collectionSets.length.toString(),
      icon: Package,
      color: '#6366f1',
      bgColor: '#f0f9ff',
    },
    {
      title: 'Collection Value',
      value: `$${totalValue.toFixed(0)}`,
      icon: DollarSign,
      color: '#10b981',
      bgColor: '#f0fdf4',
    },
    {
      title: 'Profit/Loss',
      value: `${profit >= 0 ? '+' : ''}$${profit.toFixed(0)}`,
      icon: TrendingUp,
      color: profit >= 0 ? '#10b981' : '#ef4444',
      bgColor: profit >= 0 ? '#f0fdf4' : '#fef2f2',
    },
  ];

  const recentSets = collectionSets
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 3);

  return (
    <View style={styles.container}>
      {/* Hero Header */}
      <View style={styles.heroHeader}>
        <View style={styles.heroContent}>
          <View style={styles.welcomeSection}>
            <View style={styles.titleRow}>
              <Sparkles size={28} color="#fbbf24" />
              <Text style={styles.welcomeTitle}>My LEGO Collection</Text>
            </View>
            <Text style={styles.welcomeSubtitle}>
              {collectionSets.length === 0 
                ? 'Start your LEGO journey today' 
                : `${collectionSets.length} sets • $${totalValue.toFixed(0)} value`
              }
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {collectionSets.length === 0 ? (
          /* Beautiful Empty State */
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Package size={80} color="#e5e7eb" strokeWidth={1.5} />
            </View>
            <Text style={styles.emptyTitle}>Welcome to Your LEGO Collection</Text>
            <Text style={styles.emptySubtitle}>
              Start building your digital collection by adding your first LEGO set
            </Text>
            <TouchableOpacity style={styles.getStartedButton}>
              <Plus size={24} color="#ffffff" strokeWidth={2.5} />
              <Text style={styles.getStartedText}>Add Your First Set</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Quick Stats */}
            <View style={styles.statsSection}>
              <Text style={styles.sectionTitle}>Collection Overview</Text>
              <View style={styles.statsGrid}>
                {quickStats.map((stat, index) => {
                  const IconComponent = stat.icon;
                  return (
                    <View key={index} style={[styles.statCard, { backgroundColor: stat.bgColor }]}>
                      <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                        <IconComponent size={24} color={stat.color} strokeWidth={2.5} />
                      </View>
                      <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                      <Text style={styles.statTitle}>{stat.title}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Recent Sets */}
            <View style={styles.recentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Additions</Text>
                <TouchableOpacity style={styles.viewAllButton}>
                  <Text style={styles.viewAllText}>View All</Text>
                  <ArrowRight size={16} color="#6366f1" strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.recentScroll}>
                {recentSets.map(set => (
                  <TouchableOpacity key={set.id} style={styles.recentCard}>
                    <View style={styles.recentImageContainer}>
                      {set.set_data.set_img_url ? (
                        <Image source={{ uri: set.set_data.set_img_url }} style={styles.recentImage} />
                      ) : (
                        <View style={styles.recentPlaceholder}>
                          <Package size={32} color="#9ca3af" />
                        </View>
                      )}
                      <View style={styles.recentBadge}>
                        <Star size={12} color="#fbbf24" fill="#fbbf24" />
                      </View>
                    </View>
                    <Text style={styles.recentName} numberOfLines={2}>{set.set_data.name}</Text>
                    <Text style={styles.recentNumber}>{set.set_num}</Text>
                    <Text style={styles.recentValue}>
                      {set.current_value ? `$${set.current_value.toFixed(0)}` : 'No value'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </>
        )}

        {/* Bottom Padding for Tab Bar */}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  heroHeader: {
    backgroundColor: '#ffffff',
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 12,
  },
  heroContent: {
    alignItems: 'center',
  },
  welcomeSection: {
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1f2937',
    marginLeft: 12,
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontSize: 18,
    color: '#6b7280',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#f9fafb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 2,
    borderColor: '#f3f4f6',
    borderStyle: 'dashed',
  },
  emptyTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 18,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 40,
    fontWeight: '500',
  },
  getStartedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 32,
    paddingVertical: 20,
    borderRadius: 24,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  getStartedText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 12,
  },
  statsSection: {
    marginTop: 32,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1f2937',
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  statTitle: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
    textAlign: 'center',
  },
  recentSection: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 16,
    color: '#6366f1',
    fontWeight: '600',
    marginRight: 8,
  },
  recentScroll: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  recentCard: {
    width: 160,
    marginRight: 16,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  recentImageContainer: {
    position: 'relative',
    height: 120,
    marginBottom: 16,
  },
  recentImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    backgroundColor: '#f9fafb',
  },
  recentPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  recentName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8,
    lineHeight: 20,
  },
  recentNumber: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
    marginBottom: 8,
  },
  recentValue: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: '700',
  },
  bottomPadding: {
    height: 120,
  },
});