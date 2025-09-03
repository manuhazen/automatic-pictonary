import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, TextInput, FlatList, KeyboardAvoidingView, Platform, Alert, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Svg, Path } from 'react-native-svg';
import { toast } from 'sonner-native';
import { supabase, ensureSupabaseConfigured } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { Button as PButton } from '@/components/ui/Button';
import { Eraser, PaperPlaneRight, SignOut } from 'phosphor-react-native';
import { useQuery } from '@tanstack/react-query';

type Point = { x: number; y: number };
type Stroke = { id: string; color: string; width: number; points: Point[] };

export default function Room() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { nickname, role, currentWord } = useUserStore();
  const { height: winH } = useWindowDimensions();
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [current, setCurrent] = useState<Stroke | null>(null);
  const [guesses, setGuesses] = useState<{ user: string; text: string; t: number }[]>([]);
  const [guess, setGuess] = useState('');
  const drawingRef = useRef(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    try { ensureSupabaseConfigured(); } catch (e: any) { toast.error(e.message); }
  }, []);

  // Require nickname before entering a room
  useEffect(() => {
    if (!nickname?.trim()) {
      toast.error('Please enter a nickname before joining a room');
      router.replace('/(tabs)/index');
    }
  }, [nickname]);

  // Fetch room name to display instead of UUID
  const roomQuery = useQuery({
    queryKey: ['room', id],
    enabled: Boolean(id && supabase),
    queryFn: async (): Promise<{ name: string } | null> => {
      const { data, error } = await supabase.from('rooms').select('name').eq('id', id).single();
      if (error) throw error;
      return data as any;
    },
  });

  useEffect(() => {
    if (!supabase || !id) return;
    const channel = supabase.channel(`room:${id}`);
    channel
      .on('broadcast', { event: 'stroke' }, (payload) => {
        const s = payload.payload as Stroke;
        setStrokes((prev) => [...prev, s]);
      })
      .on('broadcast', { event: 'clear' }, () => {
        setStrokes([]);
      })
      .on('broadcast', { event: 'guess' }, (payload) => {
        const { user, text } = payload.payload as { user: string; text: string };
        setGuesses((g) => [{ user, text, t: Date.now() }, ...g]);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          toast.success('Connected to room');
        }
      });
    channelRef.current = channel;
    return () => {
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [id]);

  // Lightweight presence heartbeat in room_members
  useEffect(() => {
    if (!supabase || !id) return;
    const memberKey = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    let active = true;
    (async () => {
      await supabase.from('room_members').upsert({ room_id: id, member_key: memberKey, nickname, role });
    })();
    const timer = setInterval(() => {
      if (!active) return;
      supabase.from('room_members').update({ last_seen: new Date().toISOString() }).match({ room_id: id, member_key: memberKey });
    }, 20000);
    return () => {
      active = false;
      clearInterval(timer);
      supabase.from('room_members').delete().match({ room_id: id, member_key: memberKey });
    };
  }, [id, nickname, role]);

  const pathFromPoints = (points: Point[]) =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const onTouchStart = (e: any) => {
    if (role !== 'host') return;
    drawingRef.current = true;
    const { locationX: x, locationY: y } = e.nativeEvent;
    const stroke: Stroke = { id: `${Date.now()}`, color: '#111827', width: 4, points: [{ x, y }] };
    setCurrent(stroke);
  };
  const onTouchMove = (e: any) => {
    if (!drawingRef.current || role !== 'host') return;
    const { locationX: x, locationY: y } = e.nativeEvent;
    setCurrent((s) => (s ? { ...s, points: [...s.points, { x, y }] } : s));
  };
  const onTouchEnd = () => {
    if (!current || role !== 'host') return;
    drawingRef.current = false;
    setStrokes((prev) => [...prev, current]);
    setCurrent(null);
    // Broadcast the stroke to the room (ephemeral, no DB write)
    channelRef.current?.send({ type: 'broadcast', event: 'stroke', payload: current });
  };

  const submitGuess = () => {
    if (!guess.trim()) return;
    const entry = { user: nickname || 'Guest', text: guess.trim() };
    setGuesses((g) => [{ user: entry.user, text: entry.text, t: Date.now() }, ...g]);
    channelRef.current?.send({ type: 'broadcast', event: 'guess', payload: entry });
    setGuess('');
  };

  const clearCanvas = () => {
    Alert.alert('Clear canvas?', 'This will remove all strokes for everyone in the room.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear', style: 'destructive', onPress: () => {
          setStrokes([]);
          channelRef.current?.send({ type: 'broadcast', event: 'clear', payload: {} });
        }
      },
    ]);
  };

  const canvasHeight = Math.max(260, Math.floor(winH * 0.45));
  const canvas = (
    <View
      style={[styles.canvas, { height: canvasHeight }]}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <Svg width="100%" height="100%">
        {strokes.map((s) => (
          <Path key={s.id} d={pathFromPoints(s.points)} stroke={s.color} strokeWidth={s.width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {current && (
          <Path d={pathFromPoints(current.points)} stroke={current.color} strokeWidth={current.width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </Svg>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={{ flex: 1 }}>
        <ThemedView style={styles.container}>
          <ThemedText type="title">{roomQuery.data?.name ?? `Room ${id}`}</ThemedText>
        <View style={styles.topRow}>
          <ThemedText>
            {role === 'host' ? `You are drawing: ${currentWord ?? '...'}` : 'Guess what is being drawn!'}
          </ThemedText>
          {role === 'host' && (
            <PButton title="Clear" size="sm" variant="outline" leftIcon={<Eraser size={16} color="#111827" />} onPress={clearCanvas} />
          )}
        </View>
        {canvas}
        <View style={{ height: 8 }} />
        <View style={styles.row}>
          <TextInput
            placeholder="Type your guess..."
            value={guess}
            onChangeText={setGuess}
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <PButton title="Send" size="sm" leftIcon={<PaperPlaneRight size={16} color="#111827" />} onPress={submitGuess} />
        </View>
        <FlatList
          data={guesses}
          keyExtractor={(item) => String(item.t)}
          renderItem={({ item }) => (
            <ThemedText>
              <ThemedText type="defaultSemiBold">{item.user}: </ThemedText>
              {item.text}
            </ThemedText>
          )}
          contentContainerStyle={{ gap: 6, paddingVertical: 8 }}
          style={{ flex: 1 }}
          inverted
        />
        <View style={{ height: 8 }} />
        <PButton title="Leave Room" variant="outline" leftIcon={<SignOut size={18} color="#111827" />} onPress={() => router.back()} />
        </ThemedView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 8 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  canvas: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e2e8f0',
  },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
