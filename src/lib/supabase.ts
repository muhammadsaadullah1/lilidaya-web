import { createClient } from '@supabase/supabase-js';

// Same Supabase project as the mobile app
export const SUPABASE_CONFIG = {
  url: 'https://vtehqpjeevckyltuksht.supabase.co',
  anonKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0ZWhxcGplZXZja3lsdHVrc2h0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyMzQ0MzYsImV4cCI6MjA5MzgxMDQzNn0.POWsg2KWvRwAeFxyTovLLueTVT_WOCHqOhg38X3aPqM',
} as const;

export const supabase = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
});

export const db = {
  // ─── Profiles ───────────────────────────────────
  async getUserProfile(userId: string) {
    return supabase.from('profiles').select('*').eq('id', userId).single();
  },

  // ─── Journal Entries ────────────────────────────
  async getJournalEntries(userId: string) {
    return supabase
      .from('journal_entries')
      .select('*, journal_media(*), memory_blocks(*)')
      .eq('user_id', userId)
      .order('entry_date', { ascending: false })
      .order('entry_time', { ascending: false });
  },

  async getJournalEntryById(entryId: string) {
    return supabase
      .from('journal_entries')
      .select('*, journal_media(*), memory_blocks(*)')
      .eq('id', entryId)
      .single();
  },

  async getMemoriesOnThisDay(userId: string, month: number, day: number) {
    return supabase
      .from('journal_entries')
      .select('*, journal_media(*)')
      .eq('user_id', userId)
      .filter('entry_date', 'like', `%-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`)
      .order('entry_date', { ascending: false });
  },

  async getRecentMemories(userId: string, count = 5) {
    return supabase
      .from('journal_entries')
      .select('*, journal_media(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(count);
  },

  async getRandomMemory(userId: string) {
    const { data: all } = await supabase
      .from('journal_entries')
      .select('*, journal_media(*)')
      .eq('user_id', userId);
    if (!all || all.length === 0) return { data: null };
    const random = all[Math.floor(Math.random() * all.length)];
    return { data: random };
  },

  async createJournalEntry(userId: string, entry: Record<string, unknown>) {
    return supabase.from('journal_entries').insert({ user_id: userId, ...entry }).select().single();
  },

  async updateJournalEntry(entryId: string, updates: Record<string, unknown>) {
    return supabase.from('journal_entries').update(updates).eq('id', entryId).select().single();
  },

  async deleteJournalEntry(entryId: string) {
    return supabase.from('journal_entries').delete().eq('id', entryId);
  },

  async toggleFavorite(entryId: string, isFavorite: boolean) {
    return supabase.from('journal_entries').update({ is_favorite: isFavorite }).eq('id', entryId);
  },

  // ─── Memory Blocks ──────────────────────────────
  async addMemoryBlock(entryId: string, block: Record<string, unknown>) {
    return supabase.from('memory_blocks').insert({ journal_entry_id: entryId, ...block }).select().single();
  },

  // ─── Journal Media ──────────────────────────────
  async addJournalMedia(entryId: string, media: Record<string, unknown>) {
    return supabase.from('journal_media').insert({ journal_entry_id: entryId, ...media }).select().single();
  },

  // ─── Tags ───────────────────────────────────────
  async getTags(userId: string) {
    return supabase.from('tags').select('*').eq('user_id', userId).order('name');
  },

  async createTag(userId: string, name: string, color?: string) {
    return supabase.from('tags').insert({ user_id: userId, name, color }).select().single();
  },

  async deleteTag(tagId: string) {
    return supabase.from('tags').delete().eq('id', tagId);
  },

  // ─── People ─────────────────────────────────────
  async getPeople(userId: string) {
    return supabase.from('people').select('*').eq('user_id', userId).order('name');
  },

  async createPerson(userId: string, name: string) {
    return supabase.from('people').insert({ user_id: userId, name }).select().single();
  },

  async deletePerson(personId: string) {
    return supabase.from('people').delete().eq('id', personId);
  },

  // ─── Albums / Memory Islands ────────────────────
  async getAlbums(userId: string) {
    return supabase.from('albums').select('*').eq('user_id', userId).order('sort_order', { ascending: true });
  },

  async getAlbumEntries(albumId: string) {
    return supabase.from('album_entries').select('journal_entries(*, journal_media(*))').eq('album_id', albumId);
  },

  async createAlbum(userId: string, album: Record<string, unknown>) {
    return supabase.from('albums').insert({ user_id: userId, ...album }).select().single();
  },

  async addToAlbum(albumId: string, entryId: string) {
    return supabase.from('album_entries').insert({ album_id: albumId, journal_entry_id: entryId });
  },

  async removeFromAlbum(albumId: string, entryId: string) {
    return supabase.from('album_entries').delete().eq('album_id', albumId).eq('journal_entry_id', entryId);
  },

  async deleteAlbum(albumId: string) {
    return supabase.from('albums').delete().eq('id', albumId);
  },

  // ─── Streaks ────────────────────────────────────
  async getStreak(userId: string) {
    return supabase.from('streaks').select('*').eq('user_id', userId).single();
  },

  // ─── Capsules ───────────────────────────────────
  async getCapsules(userId: string) {
    return supabase
      .from('capsules')
      .select('*, journal_entries!inner(*, journal_media(*))')
      .eq('user_id', userId)
      .order('open_date', { ascending: true });
  },

  async createCapsule(userId: string, entryId: string, openDate: string) {
    return supabase.from('capsules').insert({ user_id: userId, journal_entry_id: entryId, open_date: openDate }).select().single();
  },

  // ─── Notifications ──────────────────────────────
  async getNotifications(userId: string) {
    return supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);
  },

  async markNotificationRead(notificationId: string) {
    return supabase.from('notifications').update({ is_read: true }).eq('id', notificationId);
  },

  async markAllNotificationsRead(userId: string) {
    return supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
  },

  async getUnreadCount(userId: string) {
    const { count } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    return count || 0;
  },

  // ─── Settings ───────────────────────────────────
  async getSettings(userId: string) {
    return supabase.from('user_settings').select('*').eq('user_id', userId).single();
  },

  async saveSettings(userId: string, settings: Record<string, unknown>) {
    const { data } = await supabase.from('user_settings').select('*').eq('user_id', userId).single();
    if (data) {
      return supabase.from('user_settings').update({ settings }).eq('user_id', userId);
    }
    return supabase.from('user_settings').insert({ user_id: userId, settings });
  },

  // ─── Stats ──────────────────────────────────────
  async getEntryCount(userId: string) {
    const { count } = await supabase
      .from('journal_entries')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);
    return count || 0;
  },

  async getTotalPhotos(userId: string) {
    const { count } = await supabase
      .from('journal_media')
      .select('id, journal_entries!inner(user_id)', { count: 'exact', head: true })
      .eq('journal_entries.user_id', userId)
      .eq('media_type', 'image');
    return count || 0;
  },

  async getNearestMemories(lat: number, lng: number, page = 0, pageSize = 5) {
    return supabase.rpc('nearest_memories', {
      p_lat: lat,
      p_lng: lng,
      p_page: page,
      p_page_size: pageSize,
    });
  },

  // ─── Friends ────────────────────────────────────
  async sendFriendRequest(email: string) {
    return supabase.rpc('send_friend_request', { p_email: email });
  },

  async acceptFriendRequest(requestId: string) {
    return supabase.rpc('accept_friend_request', { p_request_id: requestId });
  },

  async declineFriendRequest(requestId: string) {
    return supabase.rpc('decline_friend_request', { p_request_id: requestId });
  },

  async removeFriend(friendId: string) {
    return supabase.rpc('remove_friend', { p_friend_id: friendId });
  },

  async cancelFriendRequest(requestId: string) {
    return supabase.from('friend_requests').delete().eq('id', requestId);
  },

  async getFriends() {
    return supabase.rpc('get_friends');
  },

  async getFriendRequests() {
    return supabase.rpc('get_friend_requests');
  },

  async getPendingRequestCount(userId: string) {
    const { count } = await supabase
      .from('friend_requests')
      .select('id', { count: 'exact', head: true })
      .eq('recipient_id', userId)
      .eq('status', 'pending');
    return count || 0;
  },
};

const EXT: Record<'image' | 'video' | 'audio', string> = {
  image: 'jpg',
  video: 'mp4',
  audio: 'webm',
};

export async function uploadFile(file: File | Blob, userId: string, type: 'image' | 'video' | 'audio'): Promise<string> {
  let ext = EXT[type];
  if (type === 'image' && file instanceof File && file.name.includes('.')) {
    ext = file.name.split('.').pop()!.toLowerCase();
  }
  if (type === 'video' && file instanceof File && file.name.includes('.')) {
    ext = file.name.split('.').pop()!.toLowerCase();
  }
  const contentType =
    (file instanceof File && file.type) ||
    (type === 'audio' ? 'audio/webm' : type === 'video' ? 'video/mp4' : 'image/jpeg');

  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 8);
  const path = `${userId}/${ts}_${rand}.${ext}`;

  const { error } = await supabase.storage.from('journal-media').upload(path, file, {
    contentType,
    upsert: true,
  });
  if (error) throw error;

  const { data } = supabase.storage.from('journal-media').getPublicUrl(path);
  return data.publicUrl;
}

export default supabase;
