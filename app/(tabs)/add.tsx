import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Package, Target, User, Heart, Search, Database, Camera, Upload, ArrowRight, Sparkles } from 'lucide-react-native';

const { width: screenWidth } = Dimensions.get('window');

export default function AddScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = [
    {
      id: 'sets',
      title: 'LEGO Sets',
      subtitle: 'Official LEGO sets from any theme',
      icon: Package,
      color: '#6366f1',
      bgColor: '#f0f9ff',
    },
    {
      id: 'mocs',
      title: 'MOCs',
      subtitle: 'My Own Creations and custom builds',
      icon: Target,
      color: '#8b5cf6',
      bgColor: '#faf5ff',
    },
    {
      id: 'minifigures',
      title: 'Minifigures',
      subtitle: 'Individual characters and figures',
      icon: User,
      color: '#f59e0b',
      bgColor: '#fffbeb',
    },
    {
      id: 'wishlist',
      title: 'Wishlist',
      subtitle: 'Sets and items you want to buy',
      icon: Heart,
      color: '#ef4444',
      bgColor: '#fef2f2',
    },
  ];

  const quickActions = [
    {
      id: 'scan',
      title: 'Scan Barcode',
      subtitle: 'Quick identification',
      icon: Camera,
      color: '#10b981',
    },
    {
      id: 'bulk',
      title: 'Bulk Import',
      subtitle: 'CSV or spreadsheet',
      icon: Upload,
      color: '#06b6d4',
    },
    {
      id: 'lots',
      title: 'Process Lot',
      subtitle: 'Identify bulk pieces',
      icon: Search,
      color: '#8b5cf6',
    },
    {
      id: 'parts',
      title: 'Parts Inventory',
      subtitle: 'Individual pieces',
      icon: Database,
      color: '#10b981',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Hero Header */}
      <View style={styles.heroHeader}>
        <View style={styles.heroContent}>
          <View style={styles.titleContainer}>
            <Sparkles size={32} color="#fbbf24" />
            <Text style={styles.title}>Add to Collection</Text>
          </View>
          <Text style={styles.subtitle}>What would you like to add today?</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Main Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Main Categories</Text>
          <View style={styles.categoriesGrid}>
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <TouchableOpacity
                  key={category.id}
                  style={[styles.categoryCard, { backgroundColor: category.bgColor }]}
                  onPress={() => setSelectedCategory(category.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.cardContent}>
                    <View style={[styles.iconContainer, { backgroundColor: `${category.color}20` }]}>
                      <IconComponent size={32} color={category.color} strokeWidth={2.5} />
                    </View>
                    <Text style={styles.categoryTitle}>{category.title}</Text>
                    <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
                  </View>
                  <View style={styles.cardArrow}>
                    <ArrowRight size={20} color={category.color} strokeWidth={2.5} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action) => {
              const IconComponent = action.icon;
              return (
                <TouchableOpacity
                  key={action.id}
                  style={styles.quickActionCard}
                  activeOpacity={0.8}
                >
                  <View style={[styles.quickActionIcon, { backgroundColor: `${action.color}15` }]}>
                    <IconComponent size={24} color={action.color} strokeWidth={2.5} />
                  </View>
                  <Text style={styles.quickActionTitle}>{action.title}</Text>
                  <Text style={styles.quickActionSubtitle}>{action.subtitle}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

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
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1f2937',
    marginLeft: 12,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    color: '#6b7280',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  section: {
    marginTop: 32,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1f2937',
    marginBottom: 20,
  },
  categoriesGrid: {
    gap: 16,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
    marginBottom: 16,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1f2937',
    marginBottom: 4,
    flex: 1,
  },
  categorySubtitle: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
    flex: 1,
  },
  cardArrow: {
    marginLeft: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  quickActionCard: {
    width: (screenWidth - 72) / 2,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  quickActionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  bottomPadding: {
    height: 120,
  },
});