import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button as PButton } from "@/components/ui/Button";
import { ensureSupabaseConfigured, supabase } from "@/lib/supabase";
import { useUserStore } from "@/store/useUserStore";
import { useRouter } from "expo-router";
import { PaintBrush } from "phosphor-react-native";
import React, { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { toast } from "sonner-native";

export default function HomeScreen() {
  const router = useRouter();
  const { nickname, setNickname, setRole, setRoom, setWord } = useUserStore();
  const [roomName, setRoomName] = useState("");
  const words = [
    "Sunflower",
    "Rocket",
    "Guitar",
    "Pizza",
    "Elephant",
    "Rainbow",
    "Mountain",
    "Robot",
  ];

  const createRoom = async () => {
    try {
      if (!nickname.trim()) {
        toast.error("Please enter a nickname");
        return;
      }
      ensureSupabaseConfigured();
      const name =
        roomName.trim() || `Room ${Math.floor(Math.random() * 1000)}`;
      const { data, error } = await supabase
        .from("rooms")
        .insert({ name })
        .select()
        .single();
      if (error) throw error;
      setRole("host");
      setRoom(data.id);
      const word = words[Math.floor(Math.random() * words.length)];
      setWord(word);
      toast.success("Room created");
      router.push(`/room/${data.id}`);
    } catch (e: any) {
      toast.error(e.message || "Failed to create room");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        <View style={styles.hero}>
          <PaintBrush size={40} color="#8ecae6" weight="fill" />
          <ThemedText type="title">Pictionary</ThemedText>
        </View>
        <View style={styles.card}>
          <ThemedText type="subtitle">Your Nickname</ThemedText>
          <TextInput
            placeholder="Enter a nickname"
            value={nickname}
            onChangeText={setNickname}
            style={styles.input}
            autoCapitalize="words"
          />
        </View>
        <View style={styles.card}>
          <ThemedText type="subtitle">Create a Room</ThemedText>
          <TextInput
            placeholder="Optional: Room name"
            value={roomName}
            onChangeText={setRoomName}
            style={styles.input}
          />
          <PButton
            title="Create & Draw"
            onPress={createRoom}
            disabled={!nickname.trim()}
          />
        </View>
        <View style={styles.card}>
          <ThemedText>Or join from Rooms tab</ThemedText>
          <PButton
            title="Browse Rooms"
            variant="outline"
            onPress={() => router.push("/(tabs)/explore")}
          />
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  hero: { flexDirection: "row", alignItems: "center", gap: 8 },
  card: { gap: 8 },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
