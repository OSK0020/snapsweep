import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getExpoDatabase } from '../../db/expoAdapter';
import { isHapticsEnabled, setHapticsEnabled } from '../../services/hapticsService';

const DAILY_GOAL_KEY = '@photo-declutter/daily-goal';

export default function SettingsScreen() {
  const [hapticsOn, setHapticsOn] = useState(isHapticsEnabled());
  const [dailyGoalTarget, setDailyGoalTarget] = useState(10);

  useEffect(() => {
    AsyncStorage.getItem(DAILY_GOAL_KEY)
      .then((val) => {
        if (val) {
          const num = parseInt(val, 10);
          if (!isNaN(num)) setDailyGoalTarget(num);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleHaptics = (val: boolean) => {
    setHapticsOn(val);
    setHapticsEnabled(val);
  };

  const handleGoalChange = async (val: number) => {
    setDailyGoalTarget(val);
    try {
      await AsyncStorage.setItem(DAILY_GOAL_KEY, String(val));
    } catch (err) {
      console.warn('Failed to save daily goal setting:', err);
    }
  };

  const handleResetStats = async () => {
    Alert.alert(
      'Reset Statistics?',
      'This will clear your local swipe history and streak data stored in SQLite. Staged photos in your trash queue will not be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Data',
          style: 'destructive',
          onPress: async () => {
            try {
              const db = await getExpoDatabase();
              await db.runAsync('DELETE FROM swipe_actions');
              await db.runAsync('DELETE FROM daily_stats');
              await db.runAsync('DELETE FROM user_streak');
              Alert.alert('Reset Complete', 'Local statistics have been cleared.');
            } catch (err) {
              console.error('Failed to reset stats:', err);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings & Preferences</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Preference Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          {/* Haptics */}
          <View style={styles.settingRow}>
            <View style={styles.settingTextGroup}>
              <Text style={styles.settingLabel}>Haptic Feedback</Text>
              <Text style={styles.settingDesc}>Vibrate on card swipes and double-tap gestures</Text>
            </View>
            <Switch
              value={hapticsOn}
              onValueChange={handleToggleHaptics}
              trackColor={{ false: '#334155', true: '#0EA5E9' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Daily Goal Target */}
          <View style={styles.settingRow}>
            <View style={styles.settingTextGroup}>
              <Text style={styles.settingLabel}>Daily Goal Target</Text>
              <Text style={styles.settingDesc}>Number of photos to swipe per day for streak</Text>
            </View>
            <View style={styles.goalSelector}>
              {[5, 10, 25].map((val) => (
                <Pressable
                  key={val}
                  style={[styles.goalPill, dailyGoalTarget === val && styles.activeGoalPill]}
                  onPress={() => handleGoalChange(val)}
                >
                  <Text
                    style={[styles.goalPillText, dailyGoalTarget === val && styles.activeGoalText]}
                  >
                    {val}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* Data & Storage Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Data & Storage</Text>

          <Pressable
            style={({ pressed }) => [styles.dangerButton, pressed && styles.pressed]}
            onPress={handleResetStats}
          >
            <Text style={styles.dangerButtonText}>Reset Local Analytics & History</Text>
          </Pressable>
        </View>

        {/* About App */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.infoText}>SnapSweep • Version 1.0.0</Text>
          <Text style={styles.subInfoText}>
            100% Offline • Android & iOS Private Gallery Cleaner
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  sectionCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingTextGroup: {
    flex: 1,
    paddingRight: 12,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 12,
    color: '#94A3B8',
  },
  goalSelector: {
    flexDirection: 'row',
    gap: 6,
  },
  goalPill: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  activeGoalPill: {
    backgroundColor: '#0EA5E9',
    borderColor: '#38BDF8',
  },
  goalPillText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  activeGoalText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  dangerButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  dangerButtonText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
  },
  infoText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
  },
  subInfoText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  pressed: {
    opacity: 0.8,
  },
});
