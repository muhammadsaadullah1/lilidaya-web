export type MemoryType =
  | 'quick_thought'
  | 'diary'
  | 'photo_story'
  | 'travel'
  | 'voice_journal'
  | 'gratitude'
  | 'dream'
  | 'idea'
  | 'daily_reflection';

export type Mood = 'amazing' | 'good' | 'okay' | 'bad' | 'terrible';
export type MediaType = 'image' | 'video' | 'audio';
export type BlockType =
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'quote'
  | 'drawing'
  | 'sticker'
  | 'checklist'
  | 'location'
  | 'weather'
  | 'music'
  | 'divider';
export type BlockSize = 'small' | 'medium' | 'large' | 'full';

export interface JournalMedia {
  id: string;
  journal_entry_id: string;
  media_type: MediaType;
  media_url: string;
  file_size?: number;
  duration?: number;
  thumbnail_url?: string;
  position?: number;
  created_at: string;
}

export interface MemoryBlock {
  id: string;
  journal_entry_id: string;
  block_type: BlockType;
  content?: string;
  media_url?: string;
  thumbnail_url?: string;
  duration?: number;
  position: number;
  size: BlockSize;
  style?: Record<string, unknown>;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  title?: string;
  content?: string;
  type: MemoryType;
  entry_date: string;
  entry_time?: string;
  mood?: Mood;
  location_name?: string;
  location_lat?: number;
  location_lng?: number;
  weather?: string;
  weather_icon?: string;
  music_title?: string;
  music_artist?: string;
  music_url?: string;
  color_theme?: string;
  is_favorite: boolean;
  is_locked: boolean;
  capsule_open_date?: string;
  media_url?: string;
  thumbnail_url?: string;
  duration?: number;
  tags?: { id: string; name: string }[];
  people?: { id: string; name: string }[];
  journal_media?: JournalMedia[];
  memory_blocks?: MemoryBlock[];
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: string;
  user_id: string;
  name: string;
  color?: string;
  icon?: string;
  created_at: string;
}

export interface Person {
  id: string;
  user_id: string;
  name: string;
  avatar_url?: string;
  relationship?: string;
  created_at: string;
}

export interface Album {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  cover_url?: string;
  icon?: string;
  color?: string;
  sort_order: number;
  created_at: string;
  entry_count?: number;
}

export interface Streak {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_entry_date?: string;
  total_entries: number;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  email?: string;
  name?: string;
  full_name?: string;
  avatar_url?: string;
  onboarding_completed: boolean;
  is_premium: boolean;
  created_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title?: string;
  body?: string;
  is_read: boolean;
  created_at: string;
}

export interface FriendInfo {
  friend_id: string;
  name?: string;
  email?: string;
  avatar_url?: string;
  friend_since: string;
}

export interface FriendRequestItem {
  request_id: string;
  direction: 'incoming' | 'outgoing';
  user_id: string;
  name?: string;
  email?: string;
  avatar_url?: string;
  status: string;
  created_at: string;
}

export const MEMORY_TYPES: {
  key: MemoryType;
  label: string;
  icon: string;
  description: string;
  color: string;
}[] = [
  { key: 'quick_thought', label: 'Quick Thought', icon: 'flash', description: 'Capture a fleeting moment', color: '#C4B5E0' },
  { key: 'diary', label: 'Diary Entry', icon: 'book', description: 'Pour your heart out', color: '#F2A7B3' },
  { key: 'photo_story', label: 'Photo Story', icon: 'camera', description: 'Let pictures speak', color: '#F0C8A0' },
  { key: 'travel', label: 'Travel Memory', icon: 'map', description: 'Preserve an adventure', color: '#A8D8C8' },
  { key: 'voice_journal', label: 'Voice Journal', icon: 'mic', description: 'Speak your truth', color: '#E8D48C' },
  { key: 'gratitude', label: 'Gratitude', icon: 'heart', description: 'Count your blessings', color: '#F4C4CC' },
  { key: 'dream', label: 'Dream', icon: 'moon', description: 'Record your dreams', color: '#D9CEED' },
  { key: 'idea', label: 'Idea', icon: 'bulb', description: 'Never lose a spark', color: '#F0E0B0' },
  { key: 'daily_reflection', label: 'Daily Reflection', icon: 'sun', description: 'Review your day', color: '#C4E8DC' },
];

export const MOODS: { key: Mood; label: string; emoji: string; color: string }[] = [
  { key: 'amazing', label: 'Amazing', emoji: '✨', color: '#E8D48C' },
  { key: 'good', label: 'Good', emoji: '🌸', color: '#A8D8C8' },
  { key: 'okay', label: 'Okay', emoji: '☁️', color: '#C4B5E0' },
  { key: 'bad', label: 'Bad', emoji: '🌧', color: '#F0C8A0' },
  { key: 'terrible', label: 'Terrible', emoji: '💔', color: '#E88899' },
];

export const MoodColors: Record<Mood, string> = {
  amazing: '#E8D48C',
  good: '#A8D8C8',
  okay: '#C4B5E0',
  bad: '#F0C8A0',
  terrible: '#D27185',
};

export const MemoryTypeColors: Record<string, string> = {
  quick_thought: '#C4B5E0',
  diary: '#EC8FA3',
  photo_story: '#F0C8A0',
  travel: '#A8D8C8',
  voice_journal: '#E8D48C',
  gratitude: '#F5B5C3',
  dream: '#D9CEED',
  idea: '#F0E0B0',
  daily_reflection: '#C4E8DC',
};
