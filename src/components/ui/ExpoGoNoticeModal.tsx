import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

interface ExpoGoNoticeModalProps {
  visible: boolean;
  onDismiss: () => void;
}

export function ExpoGoNoticeModal({ visible, onDismiss }: ExpoGoNoticeModalProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.badge}>
            <Text style={styles.badgeIcon}>🛡️</Text>
            <Text style={styles.badgeText}>מצב פריוויו הדגמתי (Preview Mode)</Text>
          </View>

          <Text style={styles.title}>הודעת מערכת – הרשאות גלריה</Text>

          <Text style={styles.description}>
            גוגל ו-Expo אינן מאפשרות לאפליקציות בתוך Expo Go גישה ישירה לגלריית המכשיר ב-Android
            13+.
            {'\n\n'}
            לכן, האפליקציה פועלת כעת בצורה חלקה ב-**מצב פריוויו (Preview Mode)** עם תמונות ואלבומים
            הדגמתיים מלאים.
          </Text>

          {showDetails && (
            <View style={styles.detailsBox}>
              <Text style={styles.detailsTitle}>💡 למה זה קורה ואיך בוחנים גלריה אמיתית?</Text>
              <Text style={styles.detailsText}>
                • ב-Expo Go: גישת הגלריה מוגבלת ע"י מדיניות Google Play.
                {'\n'}• ב-APK עצמאי / iOS: הגישה לגלריית המכשיר האמיתית פועלת ב-100%.
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
              onPress={onDismiss}
            >
              <Text style={styles.primaryButtonText}>הבנתי, המשך באפליקציה</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              onPress={() => setShowDetails(!showDetails)}
            >
              <Text style={styles.secondaryButtonText}>
                {showDetails ? 'הסתר פרטים' : 'מידע טכני נוסף'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
    marginBottom: 16,
    gap: 6,
  },
  badgeIcon: {
    fontSize: 14,
  },
  badgeText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginBottom: 12,
    textAlign: 'right',
  },
  description: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 22,
    textAlign: 'right',
    marginBottom: 20,
  },
  detailsBox: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  detailsTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'right',
  },
  detailsText: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
  },
  actions: {
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  secondaryButtonText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
