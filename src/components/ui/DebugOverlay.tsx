import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, Clipboard } from 'react-native';

interface LogEntry {
  id: string;
  type: 'error' | 'warn' | 'info';
  message: string;
  timestamp: string;
}

const logsList: LogEntry[] = [];
let listeners: Array<() => void> = [];

function notifyListeners() {
  listeners.forEach((l) => l());
}

// Intercept global console logs
const originalError = console.error;
const originalWarn = console.warn;

console.error = (...args: any[]) => {
  originalError(...args);
  const message = args
    .map((a) => (typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)))
    .join(' ');
  logsList.unshift({
    id: String(Math.random()),
    type: 'error',
    message,
    timestamp: new Date().toLocaleTimeString(),
  });
  notifyListeners();
};

console.warn = (...args: any[]) => {
  originalWarn(...args);
  const message = args
    .map((a) => (typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)))
    .join(' ');
  logsList.unshift({
    id: String(Math.random()),
    type: 'warn',
    message,
    timestamp: new Date().toLocaleTimeString(),
  });
  notifyListeners();
};

export function DebugOverlay() {
  const [visible, setVisible] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    const update = () => setLogs([...logsList]);
    listeners.push(update);
    update();
    return () => {
      listeners = listeners.filter((l) => l !== update);
    };
  }, []);

  const handleCopy = () => {
    const text = logs
      .map((l) => `[${l.timestamp}] [${l.type.toUpperCase()}] ${l.message}`)
      .join('\n\n');
    Clipboard.setString(text);
  };

  const handleClear = () => {
    logsList.length = 0;
    setLogs([]);
  };

  return (
    <>
      <Pressable style={styles.floatingButton} onPress={() => setVisible(true)}>
        <Text style={styles.buttonText}>🐞</Text>
        {logs.length > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{logs.length}</Text>
          </View>
        )}
      </Pressable>

      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>App Logs & Errors ({logs.length})</Text>
              <View style={styles.actionsGroup}>
                <Pressable style={styles.actionBtn} onPress={handleCopy}>
                  <Text style={styles.actionBtnText}>Copy</Text>
                </Pressable>
                <Pressable style={styles.actionBtn} onPress={handleClear}>
                  <Text style={styles.actionBtnText}>Clear</Text>
                </Pressable>
                <Pressable
                  style={[styles.actionBtn, styles.closeBtn]}
                  onPress={() => setVisible(false)}
                >
                  <Text style={styles.closeBtnText}>✕</Text>
                </Pressable>
              </View>
            </View>

            <ScrollView style={styles.logList} contentContainerStyle={styles.logListContent}>
              {logs.length === 0 ? (
                <Text style={styles.emptyText}>No logs or errors recorded yet.</Text>
              ) : (
                logs.map((log) => (
                  <View
                    key={log.id}
                    style={[
                      styles.logCard,
                      log.type === 'error' ? styles.errorCard : styles.warnCard,
                    ]}
                  >
                    <Text style={styles.logMeta}>
                      [{log.timestamp}] {log.type.toUpperCase()}
                    </Text>
                    <Text style={styles.logMessage}>{log.message}</Text>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#0EA5E9',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99999,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  buttonText: {
    fontSize: 24,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: '80%',
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    borderTopWidth: 1,
    borderColor: '#334155',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderColor: '#1E293B',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  actionsGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  actionBtnText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '600',
  },
  closeBtn: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  closeBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  logList: {
    flex: 1,
    marginTop: 12,
  },
  logListContent: {
    gap: 10,
  },
  emptyText: {
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 32,
  },
  logCard: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  errorCard: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: '#EF4444',
  },
  warnCard: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderColor: '#F59E0B',
  },
  logMeta: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  logMessage: {
    color: '#F8FAFC',
    fontSize: 13,
    fontFamily: 'Platform',
  },
});
