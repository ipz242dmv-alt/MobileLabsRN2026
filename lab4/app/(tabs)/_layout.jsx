import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import BrandMark from '../../components/BrandMark';
import { colors, fonts } from '../../constants/theme';
import { useGame } from '../../context/GameContext';

function ScorePill() {
  const { stats } = useGame();
  return (
    <View style={styles.pill} accessibilityLabel={`Рахунок ${stats.score}`}>
      <Ionicons name="star" size={14} color={colors.orange} />
      <Text style={styles.pillText}>{stats.score}</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
        headerStyle: { backgroundColor: colors.surface },
        headerShadowVisible: false,
        headerLeft: () => (
          <View style={{ marginLeft: 16 }}>
            <BrandMark size={30} />
          </View>
        ),
        headerRight: () => <ScorePill />,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Clicker',
          tabBarLabel: 'Гра',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'game-controller' : 'game-controller-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Завдання',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'trophy' : 'trophy-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Налаштування',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'settings' : 'settings-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginRight: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#FDEBDC',
  },
  pillText: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
});
