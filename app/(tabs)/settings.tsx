import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  Modal,
} from 'react-native';
import { Key, Database, Download, Upload, Trash2, Info, Settings as SettingsIcon, ExternalLink, DollarSign, CreditCard as Edit3, Package, Target, User, Heart, Search, ChevronRight } from 'lucide-react-native';
import CustomFieldsEditor from '@/components/CustomFieldsEditor';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [offlineMode, setOfflineMode] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [showCustomFieldsEditor, setShowCustomFieldsEditor] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  const moreOptions = [
    { id: 'minifigures', title: 'Minifigures', icon: User, color: '#f59e0b' },
    { id: 'mocs', title: 'MOCs', icon: Target, color: '#8b5cf6' },
    { id: 'wishlist', title: 'Wishlist', icon: Heart, color: '#ef4444' },
    { id: 'lots', title: 'Lot Processing', icon: Search, color: '#06b6d4' },
    { id: 'inventory', title: 'Parts Inventory', icon: Database, color: '#10b981' },
  ];

  const saveApiKey = () => {
    if (!apiKey.trim()) {
      Alert.alert('Error', 'Please enter a valid API key');
      return;
    }
    
    // TODO: Save API key securely
    Alert.alert('Success', 'Rebrickable API key saved successfully');
  };

  const exportData = () => {
    Alert.alert(
      'Export Data',
      'Export your collection data to a file for backup or sharing',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Export', onPress: () => console.log('Export data') }
      ]
    );
  };

  const importData = () => {
    Alert.alert(
      'Import Data',
      'Import collection data from a backup file',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Import', onPress: () => console.log('Import data') }
      ]
    );
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your collection data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete All', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Confirm', 'Are you absolutely sure?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Yes, Delete All', style: 'destructive', onPress: () => console.log('Clear data') }
            ]);
          }
        }
      ]
    );
  };

  const openRebrickableAPI = () => {
    Alert.alert(
      'Rebrickable API',
      'You need a free Rebrickable account to get an API key. This will open the API documentation in your browser.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Browser', onPress: () => console.log('Open Rebrickable API docs') }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>More</Text>
          <Text style={styles.subtitle}>Settings & additional features</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* More Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Collection Features</Text>
          
          <View style={styles.card}>
            {moreOptions.map((option, index) => {
              const IconComponent = option.icon;
              return (
                <TouchableOpacity 
                  key={option.id}
                  style={[
                    styles.moreOptionButton,
                    index < moreOptions.length - 1 && styles.moreOptionBorder
                  ]}
                  onPress={() => console.log(`Navigate to ${option.id}`)}
                >
                  <View style={[styles.moreOptionIcon, { backgroundColor: `${option.color}15` }]}>
                    <IconComponent size={24} color={option.color} />
                  </View>
                  <Text style={styles.moreOptionTitle}>{option.title}</Text>
                  <ChevronRight size={20} color="#9ca3af" />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* API Configuration */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Key size={24} color="#6366f1" />
            <Text style={styles.sectionTitle}>Rebrickable API</Text>
          </View>
          
          <View style={styles.card}>
            <Text style={styles.cardTitle}>API Key</Text>
            <Text style={styles.cardDescription}>
              Enter your Rebrickable API key to access set and part data
            </Text>
            
            <TextInput
              style={styles.textInput}
              placeholder="Enter your Rebrickable API key"
              value={apiKey}
              onChangeText={setApiKey}
              secureTextEntry
            />
            
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.primaryButton} onPress={saveApiKey}>
                <Text style={styles.primaryButtonText}>Save API Key</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.secondaryButton} onPress={openRebrickableAPI}>
                <ExternalLink size={16} color="#6b7280" />
                <Text style={styles.secondaryButtonText}>Get API Key</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Database size={24} color="#6366f1" />
            <Text style={styles.sectionTitle}>Data Management</Text>
          </View>
          
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => setShowCustomFieldsEditor(true)}
            >
              <Edit3 size={24} color="#6366f1" />
              <View style={styles.actionButtonText}>
                <Text style={styles.actionButtonTitle}>Manage Custom Fields</Text>
                <Text style={styles.actionButtonDescription}>
                  Create and edit custom fields for your collection
                </Text>
              </View>
            </TouchableOpacity>
            
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Offline Mode</Text>
                <Text style={styles.settingDescription}>
                  Cache data locally for offline access
                </Text>
              </View>
              <Switch
                value={offlineMode}
                onValueChange={setOfflineMode}
                trackColor={{ false: '#f1f5f9', true: '#c7d2fe' }}
                thumbColor={offlineMode ? '#6366f1' : '#ffffff'}
              />
            </View>
            
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Auto Sync</Text>
                <Text style={styles.settingDescription}>
                  Automatically sync data when connected
                </Text>
              </View>
              <Switch
                value={autoSync}
                onValueChange={setAutoSync}
                trackColor={{ false: '#f1f5f9', true: '#c7d2fe' }}
                thumbColor={autoSync ? '#6366f1' : '#ffffff'}
              />
            </View>
            
            <TouchableOpacity style={styles.actionButton} onPress={() => {
              Alert.alert(
                'Refresh Data',
                'Download latest CSV data from Rebrickable?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Refresh', onPress: () => {
                    console.log('Refreshing Rebrickable data...');
                  }}
                ]
              );
            }}>
              <Download size={24} color="#6366f1" />
              <View style={styles.actionButtonText}>
                <Text style={styles.actionButtonTitle}>Refresh Rebrickable Data</Text>
                <Text style={styles.actionButtonDescription}>
                  Download latest sets, parts, and colors
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Backup & Restore */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Upload size={24} color="#6366f1" />
            <Text style={styles.sectionTitle}>Backup & Restore</Text>
          </View>
          
          <View style={styles.card}>
            <TouchableOpacity style={styles.actionButton} onPress={exportData}>
              <Download size={24} color="#10b981" />
              <View style={styles.actionButtonText}>
                <Text style={styles.actionButtonTitle}>Export Data</Text>
                <Text style={styles.actionButtonDescription}>
                  Create a backup of your collection
                </Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={importData}>
              <Upload size={24} color="#6366f1" />
              <View style={styles.actionButtonText}>
                <Text style={styles.actionButtonTitle}>Import Data</Text>
                <Text style={styles.actionButtonDescription}>
                  Restore from a backup file
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Trash2 size={24} color="#ef4444" />
            <Text style={[styles.sectionTitle, { color: '#ef4444' }]}>Danger Zone</Text>
          </View>
          
          <View style={styles.card}>
            <TouchableOpacity style={styles.dangerButton} onPress={clearAllData}>
              <Trash2 size={24} color="#ef4444" />
              <View style={styles.actionButtonText}>
                <Text style={[styles.actionButtonTitle, { color: '#ef4444' }]}>
                  Clear All Data
                </Text>
                <Text style={styles.actionButtonDescription}>
                  Permanently delete all collection data
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Info size={24} color="#6b7280" />
            <Text style={styles.sectionTitle}>About</Text>
          </View>
          
          <View style={styles.card}>
            <Text style={styles.appInfo}>LEGO Collection Manager v1.0.0</Text>
            <Text style={styles.appDescription}>
              A comprehensive tool for managing LEGO collections, processing lots, 
              and tracking inventory using Rebrickable data.
            </Text>
          </View>
        </View>
      </ScrollView>

      <CustomFieldsEditor
        visible={showCustomFieldsEditor}
        onClose={() => setShowCustomFieldsEditor(false)}
        appliesTo={['SETS', 'MOCS', 'MINIFIGURES', 'PARTS']}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 12,
  },
  headerContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1f2937',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginLeft: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  moreOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  moreOptionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  moreOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  moreOptionTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 20,
    lineHeight: 24,
  },
  textInput: {
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    fontSize: 18,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#f1f5f9',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 16,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 12,
  },
  secondaryButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 22,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  actionButtonText: {
    marginLeft: 16,
    flex: 1,
  },
  actionButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  actionButtonDescription: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 22,
  },
  appInfo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  appDescription: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 24,
  },
});