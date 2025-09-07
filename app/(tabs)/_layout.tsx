import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { Chrome as Home, ChartBar as BarChart3, Plus } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 0,
          paddingBottom: 20,
          paddingTop: 16,
          height: 90,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -8 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
          elevation: 20,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          position: 'absolute',
        },
        tabBarLabelStyle: {
          fontSize: 16,
          fontWeight: '700',
          marginTop: 8,
        },
        tabBarIconStyle: {
          marginTop: 8,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ size, color }) => (
            <Home size={32} color={color} strokeWidth={2.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analytics',
          tabBarIcon: ({ size, color }) => (
            <BarChart3 size={32} color={color} strokeWidth={2.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add',
          tabBarIcon: ({ size, color }) => (
            <View style={{
              backgroundColor: color === '#6366f1' ? '#6366f1' : '#f3f4f6',
              borderRadius: 20,
              padding: 8,
            }}>
              <Plus size={24} color={color === '#6366f1' ? '#ffffff' : '#9ca3af'} strokeWidth={3} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}