import React, { useState, useEffect } from 'react';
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
import { Plus, X, CreditCard as Edit3, Trash2, Save } from 'lucide-react-native';
import { CustomFieldDefinition } from '@/types/lego';
import { storageService } from '@/services/storage';

interface CustomFieldsEditorProps {
  visible: boolean;
  onClose: () => void;
  appliesTo: ('SETS' | 'MOCS' | 'MINIFIGURES' | 'PARTS')[];
}

export default function CustomFieldsEditor({ visible, onClose, appliesTo }: CustomFieldsEditorProps) {
  const [fieldDefinitions, setFieldDefinitions] = useState<CustomFieldDefinition[]>([]);
  const [editingField, setEditingField] = useState<CustomFieldDefinition | null>(null);
  const [showFieldForm, setShowFieldForm] = useState(false);

  useEffect(() => {
    if (visible) {
      loadFieldDefinitions();
    }
  }, [visible]);

  const loadFieldDefinitions = async () => {
    try {
      const definitions = await storageService.getCustomFieldDefinitions();
      const filtered = definitions.filter(def => 
        def.applies_to.some(type => appliesTo.includes(type))
      );
      setFieldDefinitions(filtered);
    } catch (error) {
      console.error('Error loading field definitions:', error);
    }
  };

  const createNewField = () => {
    const newField: CustomFieldDefinition = {
      id: Date.now().toString(),
      name: '',
      type: 'TEXT',
      required: false,
      applies_to: appliesTo,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setEditingField(newField);
    setShowFieldForm(true);
  };

  const editField = (field: CustomFieldDefinition) => {
    setEditingField({ ...field });
    setShowFieldForm(true);
  };

  const saveField = async () => {
    if (!editingField || !editingField.name.trim()) {
      Alert.alert('Error', 'Field name is required');
      return;
    }

    try {
      editingField.updated_at = new Date().toISOString();
      await storageService.saveCustomFieldDefinition(editingField);
      setShowFieldForm(false);
      setEditingField(null);
      loadFieldDefinitions();
    } catch (error) {
      Alert.alert('Error', 'Failed to save field definition');
    }
  };

  const deleteField = (field: CustomFieldDefinition) => {
    Alert.alert(
      'Delete Field',
      `Are you sure you want to delete "${field.name}"? This will remove the field from all items.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await storageService.deleteCustomFieldDefinition(field.id);
            loadFieldDefinitions();
          }
        }
      ]
    );
  };

  const getFieldTypeLabel = (type: string) => {
    switch (type) {
      case 'TEXT': return 'Text';
      case 'NUMBER': return 'Number';
      case 'DATE': return 'Date';
      case 'BOOLEAN': return 'Yes/No';
      case 'SELECT': return 'Dropdown';
      case 'MULTISELECT': return 'Multi-Select';
      default: return type;
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Custom Fields</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Field Definitions</Text>
              <TouchableOpacity style={styles.addButton} onPress={createNewField}>
                <Plus size={20} color="#2563eb" />
                <Text style={styles.addButtonText}>Add Field</Text>
              </TouchableOpacity>
            </View>

            {fieldDefinitions.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No custom fields defined</Text>
                <Text style={styles.emptySubtext}>
                  Create custom fields to track additional information
                </Text>
              </View>
            ) : (
              fieldDefinitions.map(field => (
                <View key={field.id} style={styles.fieldCard}>
                  <View style={styles.fieldHeader}>
                    <View style={styles.fieldInfo}>
                      <Text style={styles.fieldName}>{field.name}</Text>
                      <Text style={styles.fieldType}>
                        {getFieldTypeLabel(field.type)}
                        {field.required && ' • Required'}
                      </Text>
                    </View>
                    <View style={styles.fieldActions}>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => editField(field)}
                      >
                        <Edit3 size={16} color="#6b7280" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => deleteField(field)}
                      >
                        <Trash2 size={16} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  {field.description && (
                    <Text style={styles.fieldDescription}>{field.description}</Text>
                  )}
                </View>
              ))
            )}
          </View>
        </ScrollView>

        {/* Field Form Modal */}
        <Modal visible={showFieldForm} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.formContainer}>
              <View style={styles.formHeader}>
                <Text style={styles.formTitle}>
                  {editingField?.name ? 'Edit Field' : 'New Field'}
                </Text>
                <TouchableOpacity
                  onPress={() => setShowFieldForm(false)}
                  style={styles.closeButton}
                >
                  <X size={20} color="#6b7280" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.formContent}>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Field Name</Text>
                  <TextInput
                    style={styles.input}
                    value={editingField?.name || ''}
                    onChangeText={(text) => 
                      setEditingField(prev => prev ? { ...prev, name: text } : null)
                    }
                    placeholder="Enter field name"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Field Type</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {['TEXT', 'NUMBER', 'DATE', 'BOOLEAN', 'SELECT'].map(type => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.typeChip,
                          editingField?.type === type && styles.typeChipActive
                        ]}
                        onPress={() => 
                          setEditingField(prev => prev ? { ...prev, type: type as any } : null)
                        }
                      >
                        <Text style={[
                          styles.typeChipText,
                          editingField?.type === type && styles.typeChipTextActive
                        ]}>
                          {getFieldTypeLabel(type)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Description (Optional)</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editingField?.description || ''}
                    onChangeText={(text) => 
                      setEditingField(prev => prev ? { ...prev, description: text } : null)
                    }
                    placeholder="Describe what this field is for"
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formGroup}>
                  <View style={styles.switchRow}>
                    <Text style={styles.label}>Required Field</Text>
                    <Switch
                      value={editingField?.required || false}
                      onValueChange={(value) => 
                        setEditingField(prev => prev ? { ...prev, required: value } : null)
                      }
                      trackColor={{ false: '#e5e7eb', true: '#93c5fd' }}
                      thumbColor={editingField?.required ? '#2563eb' : '#f3f4f6'}
                    />
                  </View>
                </View>
              </ScrollView>

              <View style={styles.formActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowFieldForm(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={saveField}>
                  <Save size={16} color="#ffffff" />
                  <Text style={styles.saveButtonText}>Save Field</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </Modal>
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
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
  },
  addButtonText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  fieldCard: {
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
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  fieldInfo: {
    flex: 1,
  },
  fieldName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  fieldType: {
    fontSize: 14,
    color: '#6b7280',
  },
  fieldActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  fieldDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  formContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    color: '#111827',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
  },
  typeChipActive: {
    backgroundColor: '#2563eb',
  },
  typeChipText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  typeChipTextActive: {
    color: '#ffffff',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  cancelButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#2563eb',
    borderRadius: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ffffff',
    marginLeft: 8,
  },
});