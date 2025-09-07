import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Calendar, ChevronDown } from 'lucide-react-native';
import { CustomFieldDefinition } from '@/types/lego';
import { storageService } from '@/services/storage';

interface CustomFieldsRendererProps {
  appliesTo: ('SETS' | 'MOCS' | 'MINIFIGURES' | 'PARTS')[];
  values: Record<string, any>;
  onValuesChange: (values: Record<string, any>) => void;
  editable?: boolean;
}

export default function CustomFieldsRenderer({ 
  appliesTo, 
  values, 
  onValuesChange, 
  editable = true 
}: CustomFieldsRendererProps) {
  const [fieldDefinitions, setFieldDefinitions] = useState<CustomFieldDefinition[]>([]);

  useEffect(() => {
    loadFieldDefinitions();
  }, [appliesTo]);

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

  const updateFieldValue = (fieldId: string, value: any) => {
    const newValues = { ...values, [fieldId]: value };
    onValuesChange(newValues);
  };

  const renderField = (field: CustomFieldDefinition) => {
    const value = values[field.id] || field.default_value;

    switch (field.type) {
      case 'TEXT':
        return (
          <TextInput
            style={styles.textInput}
            value={value || ''}
            onChangeText={(text) => updateFieldValue(field.id, text)}
            placeholder={`Enter ${field.name.toLowerCase()}`}
            editable={editable}
          />
        );

      case 'NUMBER':
        return (
          <TextInput
            style={styles.textInput}
            value={value?.toString() || ''}
            onChangeText={(text) => {
              const numValue = parseFloat(text);
              updateFieldValue(field.id, isNaN(numValue) ? null : numValue);
            }}
            placeholder={`Enter ${field.name.toLowerCase()}`}
            keyboardType="numeric"
            editable={editable}
          />
        );

      case 'DATE':
        return (
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => {
              if (!editable) return;
              // In a real implementation, you'd open a date picker here
              Alert.alert('Date Picker', 'Date picker would open here');
            }}
          >
            <Text style={[styles.dateText, !value && styles.placeholderText]}>
              {value ? new Date(value).toLocaleDateString() : `Select ${field.name.toLowerCase()}`}
            </Text>
            <Calendar size={16} color="#6b7280" />
          </TouchableOpacity>
        );

      case 'BOOLEAN':
        return (
          <View style={styles.switchContainer}>
            <Switch
              value={value || false}
              onValueChange={(newValue) => updateFieldValue(field.id, newValue)}
              trackColor={{ false: '#e5e7eb', true: '#93c5fd' }}
              thumbColor={value ? '#2563eb' : '#f3f4f6'}
              disabled={!editable}
            />
            <Text style={styles.switchLabel}>
              {value ? 'Yes' : 'No'}
            </Text>
          </View>
        );

      case 'SELECT':
        return (
          <TouchableOpacity
            style={styles.selectInput}
            onPress={() => {
              if (!editable || !field.options) return;
              Alert.alert(
                field.name,
                'Select an option:',
                [
                  ...field.options.map(option => ({
                    text: option,
                    onPress: () => updateFieldValue(field.id, option)
                  })),
                  { text: 'Cancel', style: 'cancel' }
                ]
              );
            }}
          >
            <Text style={[styles.selectText, !value && styles.placeholderText]}>
              {value || `Select ${field.name.toLowerCase()}`}
            </Text>
            <ChevronDown size={16} color="#6b7280" />
          </TouchableOpacity>
        );

      case 'MULTISELECT':
        const selectedValues = Array.isArray(value) ? value : [];
        return (
          <TouchableOpacity
            style={styles.selectInput}
            onPress={() => {
              if (!editable || !field.options) return;
              // In a real implementation, you'd show a multi-select modal
              Alert.alert('Multi-Select', 'Multi-select modal would open here');
            }}
          >
            <Text style={[styles.selectText, selectedValues.length === 0 && styles.placeholderText]}>
              {selectedValues.length > 0 
                ? `${selectedValues.length} selected`
                : `Select ${field.name.toLowerCase()}`
              }
            </Text>
            <ChevronDown size={16} color="#6b7280" />
          </TouchableOpacity>
        );

      default:
        return null;
    }
  };

  if (fieldDefinitions.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Custom Fields</Text>
      {fieldDefinitions.map(field => (
        <View key={field.id} style={styles.fieldContainer}>
          <View style={styles.fieldHeader}>
            <Text style={styles.fieldLabel}>
              {field.name}
              {field.required && <Text style={styles.required}> *</Text>}
            </Text>
            {field.description && (
              <Text style={styles.fieldDescription}>{field.description}</Text>
            )}
          </View>
          {renderField(field)}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldHeader: {
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  required: {
    color: '#ef4444',
  },
  fieldDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  textInput: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    fontSize: 16,
    color: '#111827',
  },
  dateInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  dateText: {
    fontSize: 16,
    color: '#111827',
  },
  placeholderText: {
    color: '#9ca3af',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 12,
  },
  selectInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  selectText: {
    fontSize: 16,
    color: '#111827',
  },
});