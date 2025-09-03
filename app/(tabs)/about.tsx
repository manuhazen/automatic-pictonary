import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  Cloud,
  Lightning,
  PaintBrush,
  UsersThree,
} from "phosphor-react-native";
import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AboutScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView>
          <View style={styles.headerRow}>
            <PaintBrush size={32} color="#8ecae6" weight="fill" />
            <ThemedText type="title">About This Demo</ThemedText>
          </View>
          <ThemedText>
            A simple, family-friendly Pictionary built with Expo and Supabase.
            It focuses on realtime drawing and guessing with a soft pastel
            theme.
          </ThemedText>

          <View style={styles.section}>
            <View style={styles.row}>
              <Lightning size={22} color="#8ecae6" weight="fill" />
              <ThemedText type="subtitle">Tech Stack</ThemedText>
            </View>
            <ThemedText>- Expo Router (file-based navigation)</ThemedText>
            <ThemedText>- Zustand (lightweight state)</ThemedText>
            <ThemedText>- React Query (server state + caching)</ThemedText>
            <ThemedText>- Supabase Realtime (websocket channels)</ThemedText>
            <ThemedText>- Sonner Native (in-app toasts)</ThemedText>
            <ThemedText>- Phosphor Icons (friendly icons)</ThemedText>
            <ThemedText>- react-native-svg (canvas strokes)</ThemedText>
          </View>

          <View style={styles.section}>
            <View style={styles.row}>
              <UsersThree size={22} color="#8ecae6" weight="fill" />
              <ThemedText type="subtitle">Features</ThemedText>
            </View>
            <ThemedText>- Create or join rooms (no auth)</ThemedText>
            <ThemedText>- Realtime drawing and guessing</ThemedText>
            <ThemedText>- Clear canvas broadcast (host only)</ThemedText>
            <ThemedText>- Presence heartbeat + optional cleanup</ThemedText>
            <ThemedText>- Pastel theme suited for families</ThemedText>
          </View>

          <View style={styles.section}>
            <View style={styles.row}>
              <Cloud size={22} color="#8ecae6" weight="fill" />
              <ThemedText type="subtitle">Supabase</ThemedText>
            </View>
            <ThemedText>- Table: rooms (persistent list)</ThemedText>
            <ThemedText>
              - Realtime channel: room:&lt;id&gt; (strokes/guesses/clear)
            </ThemedText>
            <ThemedText>- Table: room_members (presence, optional)</ThemedText>
            <ThemedText>- SQL setup in supabase/setup.sql</ThemedText>
          </View>
        </ThemedView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  section: { gap: 4, marginTop: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
});
