import React, { useEffect } from 'react';
import { FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { supabase, ensureSupabaseConfigured } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { toast } from 'sonner-native';
import { Button as PButton } from '@/components/ui/Button';
import { Users, SignIn } from 'phosphor-react-native';

type Room = { id: string; name: string; created_at: string };

export default function RoomsScreen() {
  const router = useRouter();
  const { nickname, setRole, setRoom } = useUserStore();

  useEffect(() => {
    try { ensureSupabaseConfigured(); } catch (e: any) { toast.error(e.message); }
  }, []);

  const roomsQuery = useQuery({
    queryKey: ['rooms'],
    queryFn: async (): Promise<Room[]> => {
      const { data, error } = await supabase
        .from('rooms')
        .select('id,name,created_at')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as Room[];
    },
  });

  const joinRoom = (room: Room) => {
    if (!nickname.trim()) {
      toast.error('Please enter a nickname in Home tab');
      router.push('/(tabs)/index');
      return;
    }
    setRole('guesser');
    setRoom(room.id);
    router.push(`/room/${room.id}`);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Users size={28} color="#8ecae6" weight="fill" />
          <ThemedText type="title">Rooms</ThemedText>
        </View>
        <FlatList
          data={roomsQuery.data}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={roomsQuery.isFetching} onRefresh={() => roomsQuery.refetch()} />}
          renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={{ flex: 1 }}>
              <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
              <ThemedText style={{ opacity: 0.7 }}>{new Date(item.created_at).toLocaleString()}</ThemedText>
            </View>
            <PButton title="Join" variant="outline" size="sm" leftIcon={<SignIn size={18} color="#111827" />} onPress={() => joinRoom(item)} />
          </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          contentContainerStyle={{ paddingVertical: 8 }}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
});
