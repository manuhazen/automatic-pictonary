import { create } from 'zustand';

type Role = 'host' | 'guesser' | null;

type State = {
  nickname: string;
  role: Role;
  currentRoomId: string | null;
  currentWord: string | null;
};

type Actions = {
  setNickname: (name: string) => void;
  setRole: (role: Role) => void;
  setRoom: (roomId: string | null) => void;
  setWord: (word: string | null) => void;
  reset: () => void;
};

export const useUserStore = create<State & Actions>((set) => ({
  nickname: '',
  role: null,
  currentRoomId: null,
  currentWord: null,
  setNickname: (nickname) => set({ nickname }),
  setRole: (role) => set({ role }),
  setRoom: (currentRoomId) => set({ currentRoomId }),
  setWord: (currentWord) => set({ currentWord }),
  reset: () => set({ nickname: '', role: null, currentRoomId: null, currentWord: null }),
}));
