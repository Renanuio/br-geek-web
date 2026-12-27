// ═══════════════════════════════════════════
//  BR-GEEK — Global Type Definitions
// ═══════════════════════════════════════════

// ── Supabase ──
interface SupabaseResponse<T = any> {
  data: T | null;
  error: SupabaseError | null;
}

interface SupabaseError {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
  status?: number;
}

interface SupabaseClient {
  from(table: string): SupabaseQueryBuilder;
  auth: SupabaseAuth;
  storage: any;
}

interface SupabaseQueryBuilder {
  select(columns?: string): SupabaseQueryBuilder;
  insert(data: any): Promise<SupabaseResponse>;
  update(data: any): SupabaseQueryBuilder;
  upsert(data: any): Promise<SupabaseResponse>;
  delete(): SupabaseQueryBuilder;
  eq(column: string, value: any): SupabaseQueryBuilder;
  neq(column: string, value: any): SupabaseQueryBuilder;
  in(column: string, values: any[]): SupabaseQueryBuilder;
  not(column: string, operator: string, value: any): SupabaseQueryBuilder;
  order(column: string, options?: { ascending?: boolean }): SupabaseQueryBuilder;
  limit(count: number): SupabaseQueryBuilder;
  maybeSingle(): Promise<SupabaseResponse>;
  single(): Promise<SupabaseResponse>;
  then(callback: (result: SupabaseResponse) => any): Promise<any>;
}

interface SupabaseAuth {
  getSession(): Promise<{ data: { session: Session | null } }>;
  signInWithPassword(credentials: { email: string; password: string }): Promise<SupabaseResponse>;
  signUp(credentials: { email: string; password: string; options?: any }): Promise<SupabaseResponse>;
  signOut(): Promise<{ error: SupabaseError | null }>;
  resetPasswordForEmail(email: string, options?: any): Promise<SupabaseResponse>;
  updateUser(data: { password?: string; data?: any }): Promise<SupabaseResponse>;
  signInWithOAuth(options: { provider: string; options?: any }): Promise<SupabaseResponse>;
  onAuthStateChange(callback: (event: string, session: Session | null) => void): { unsubscribe: () => void };
}

interface Session {
  access_token: string;
  refresh_token: string;
  user: User;
  expires_at?: number;
}

interface User {
  id: string;
  email: string;
  user_metadata?: any;
  created_at?: string;
}

// ── App Data ──
interface Profile {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  bio?: string;
  xp: number;
  level: number;
  created_at: string;
}

interface Post {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar: string;
  content: string;
  images: string[] | string;
  video_url: string;
  likes: number;
  comments: number;
  liked_by_me?: boolean;
  equipped_frame?: string;
  created_at: string;
}

interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  user_name: string;
  user_avatar: string;
  content: string;
  equipped_frame?: string;
  created_at: string;
}

interface ShopItem {
  id: string;
  name: string;
  type: string;
  category: string;
  price: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
  cssClass?: string;
  animated?: boolean;
  description?: string;
}

interface UserEquipped {
  id: string;
  user_id: string;
  frame_id?: string | null;
  effect_id?: string | null;
  pet_id?: string | null;
  accessory_id?: string | null;
  badge_id?: string | null;
  theme_id?: string | null;
  title_id?: string | null;
  cursor_id?: string | null;
  sticker_id?: string | null;
  updated_at?: string;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

interface Conversation {
  id: string;
  user_id: string;
  other_id: string;
  other_name: string;
  other_avatar: string;
  last_message: string;
  last_time: string;
  unread: number;
}

// ── Utils ──
interface ApiResult {
  success: boolean;
  data?: any;
  error?: string;
  user?: User;
}

interface ToastType {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

// ── Globals ──
declare const _sb: SupabaseClient;
declare const sb: SupabaseClient;

declare const Api: {
  getUserId(): string | null;
  getProfile(userId: string): Promise<Profile | null>;
  updateProfile(userId: string, data: Partial<Profile>): Promise<ApiResult>;
  login(email: string, password: string): Promise<ApiResult>;
  register(email: string, password: string, name: string, username: string): Promise<ApiResult>;
  socialLogin(provider: string): Promise<ApiResult>;
  logout(): Promise<void>;
};

declare const App: {
  toast(type: string, title: string, message?: string): void;
  init(): void;
  navigate(hash: string): void;
  updateTopbarAvatar?(): void;
};

declare const Utils: {
  safeImage(url: string | undefined): string;
  escapeHtml(text: string | undefined): string;
  timeAgo(date: string): string;
  formatDate(date: string): string;
  formatNumber(n: number): string;
  debounce<T extends (...args: any[]) => any>(fn: T, delay: number): T;
};

// ── Frame helpers ──
declare function renderFramedAvatar(avatarUrl: string, frameClass: string, size?: number): string;
declare function getEquippedFrame(): string;
declare function updateEquippedFrameCache(itemId: string | null): void;
declare function syncEquippedFrame(): Promise<void>;
