import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { FileText, Download, ExternalLink, Plus, Trash2, Eye } from 'lucide-react-native';
import { BuildingInstruction } from '@/types/lego';
import { storageService } from '@/services/storage';
import { rebrickableService } from '@/services/rebrickable';

interface InstructionsViewerProps {
  itemType: 'SET' | 'MOC';
  itemNum: string;
  itemName: string;
}

export default function InstructionsViewer({ itemType, itemNum, itemName }: InstructionsViewerProps) {
  const [instructions, setInstructions] = useState<BuildingInstruction[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchingOnline, setSearchingOnline] = useState(false);

  useEffect(() => {
    loadInstructions();
  }, [itemType, itemNum]);

  const loadInstructions = async () => {
    try {
      const instructionsList = await storageService.getBuildingInstructionsForItem(itemType, itemNum);
      setInstructions(instructionsList);
    } catch (error) {
      console.error('Error loading instructions:', error);
    }
  };

  const searchOnlineInstructions = async () => {
    setSearchingOnline(true);
    try {
      let onlineInstructions;
      if (itemType === 'SET') {
        onlineInstructions = await rebrickableService.getSetInstructions(itemNum);
      } else {
        onlineInstructions = await rebrickableService.getMocInstructions(itemNum);
      }

      if (onlineInstructions && onlineInstructions.results) {
        // Convert Rebrickable instruction data to our format
        const convertedInstructions: BuildingInstruction[] = onlineInstructions.results.map((inst: any) => ({
          id: `${itemType}_${itemNum}_${Date.now()}_${Math.random()}`,
          item_type: itemType,
          item_num: itemNum,
          title: inst.description || `${itemName} Instructions`,
          url: inst.url,
          file_type: inst.url?.endsWith('.pdf') ? 'PDF' : 'LINK',
          quality: 'OFFICIAL',
          source: 'REBRICKABLE',
          language: 'en',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));

        // Save found instructions
        for (const instruction of convertedInstructions) {
          await storageService.saveBuildingInstruction(instruction);
        }

        loadInstructions();
        Alert.alert('Success', `Found ${convertedInstructions.length} instruction(s) online`);
      } else {
        Alert.alert('No Instructions Found', 'No building instructions were found online for this item.');
      }
    } catch (error) {
      console.error('Error searching online instructions:', error);
      Alert.alert('Error', 'Failed to search for instructions online');
    } finally {
      setSearchingOnline(false);
    }
  };

  const addManualInstruction = () => {
    Alert.prompt(
      'Add Instructions',
      'Enter the URL or title for the building instructions:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: async (input) => {
            if (input && input.trim()) {
              const isUrl = input.startsWith('http');
              const newInstruction: BuildingInstruction = {
                id: `${itemType}_${itemNum}_${Date.now()}`,
                item_type: itemType,
                item_num: itemNum,
                title: isUrl ? `${itemName} Instructions` : input.trim(),
                url: isUrl ? input.trim() : undefined,
                file_type: isUrl ? 'LINK' : 'PDF',
                quality: 'CUSTOM',
                source: 'MANUAL',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              };

              await storageService.saveBuildingInstruction(newInstruction);
              loadInstructions();
            }
          }
        }
      ],
      'plain-text'
    );
  };

  const openInstruction = async (instruction: BuildingInstruction) => {
    if (instruction.url) {
      try {
        const supported = await Linking.canOpenURL(instruction.url);
        if (supported) {
          await Linking.openURL(instruction.url);
        } else {
          Alert.alert('Error', 'Cannot open this URL');
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to open instructions');
      }
    } else {
      Alert.alert('No URL', 'This instruction has no associated URL');
    }
  };

  const deleteInstruction = (instruction: BuildingInstruction) => {
    Alert.alert(
      'Delete Instructions',
      `Remove "${instruction.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await storageService.deleteBuildingInstruction(instruction.id);
            loadInstructions();
          }
        }
      ]
    );
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'OFFICIAL': return '#10b981';
      case 'COMMUNITY': return '#3b82f6';
      case 'CUSTOM': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'LEGO': return <FileText size={16} color="#ef4444" />;
      case 'REBRICKABLE': return <FileText size={16} color="#2563eb" />;
      case 'BRICKLINK': return <FileText size={16} color="#f59e0b" />;
      default: return <FileText size={16} color="#6b7280" />;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Building Instructions</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.searchButton}
            onPress={searchOnlineInstructions}
            disabled={searchingOnline}
          >
            {searchingOnline ? (
              <ActivityIndicator size="small" color="#2563eb" />
            ) : (
              <Download size={16} color="#2563eb" />
            )}
            <Text style={styles.searchButtonText}>
              {searchingOnline ? 'Searching...' : 'Find Online'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addButton} onPress={addManualInstruction}>
            <Plus size={16} color="#2563eb" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.instructionsList}>
        {instructions.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText size={48} color="#9ca3af" />
            <Text style={styles.emptyText}>No instructions found</Text>
            <Text style={styles.emptySubtext}>
              Search online or add instructions manually
            </Text>
          </View>
        ) : (
          instructions.map(instruction => (
            <View key={instruction.id} style={styles.instructionCard}>
              <View style={styles.instructionHeader}>
                <View style={styles.instructionInfo}>
                  <View style={styles.titleRow}>
                    {getSourceIcon(instruction.source)}
                    <Text style={styles.instructionTitle} numberOfLines={2}>
                      {instruction.title}
                    </Text>
                  </View>
                  <View style={styles.metaRow}>
                    <View style={[
                      styles.qualityBadge,
                      { backgroundColor: getQualityColor(instruction.quality) }
                    ]}>
                      <Text style={styles.qualityText}>{instruction.quality}</Text>
                    </View>
                    <Text style={styles.fileType}>{instruction.file_type}</Text>
                    {instruction.language && (
                      <Text style={styles.language}>{instruction.language.toUpperCase()}</Text>
                    )}
                  </View>
                </View>
                <View style={styles.instructionActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => openInstruction(instruction)}
                  >
                    {instruction.url ? (
                      <ExternalLink size={16} color="#2563eb" />
                    ) : (
                      <Eye size={16} color="#2563eb" />
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => deleteInstruction(instruction)}
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
              
              {instruction.page_count && (
                <Text style={styles.pageCount}>
                  {instruction.page_count} pages
                </Text>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    marginRight: 8,
  },
  searchButtonText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb',
  },
  addButton: {
    padding: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
  },
  instructionsList: {
    maxHeight: 300,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
  instructionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  instructionInfo: {
    flex: 1,
    marginRight: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  qualityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  qualityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  fileType: {
    fontSize: 12,
    color: '#6b7280',
    marginRight: 8,
    marginBottom: 4,
  },
  language: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  instructionActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  pageCount: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 8,
  },
});