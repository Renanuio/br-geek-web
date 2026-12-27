// ═══════════════════════════════════════════
//  BR-GEEK — JS → TypeScript Migrator
//  Rodar: node migrate-to-ts.js
//  Não apaga os originais!
// ═══════════════════════════════════════════

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUTPUT = path.join(ROOT, 'ts');
const TYPES_DIR = path.join(OUTPUT, 'types');

// Pastas pra converter
const FOLDERS = ['js', 'js/pages'];

// Cria estrutura
function criarPastas() {
  [OUTPUT, TYPES_DIR, path.join(OUTPUT, 'pages')].forEach(function(p) {
    if (!fs.existsSync(p)) {
      fs.mkdirSync(p, { recursive: true });
      console.log('📁 Criada:', path.relative(ROOT, p));
    }
  });
}

// ── Gerar types globais ──
function gerarTypes() {
  var types = `// ═══════════════════════════════════════════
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
`;

  fs.writeFileSync(path.join(TYPES_DIR, 'global.d.ts'), types);
  console.log('✅ types/global.d.ts criado!');
}

// ── Converter arquivo JS → TS ──
function converterArquivo(caminho, pastaSaida) {
  var nome = path.basename(caminho);
  var conteudo = fs.readFileSync(caminho, 'utf-8');

  // Mudanças automáticas
  var ts = conteudo;

  // 1. Adiciona "use strict" se não tiver
  if (ts.indexOf("'use strict'") === -1 && ts.indexOf('"use strict"') === -1) {
    // não força, depende do projeto
  }

  // 2. Converte `function(` anônimas em typed
  // (só comentários JSDoc por segurança)
  ts = ts.replace(
    /const (\w+) = \{/g,
    '// @ts-check\nconst $1: Record<string, any> = {'
  );

  // 3. Adiciona tipos em callbacks comuns
  ts = ts.replace(
    /\.then$$function\(result$$/g,
    '.then(function(result: SupabaseResponse)'
  );
  ts = ts.replace(
    /\.then$$function\(resp$$/g,
    '.then(function(resp: SupabaseResponse)'
  );
  ts = ts.replace(
    /\.catch$$function\(e$$/g,
    '.catch(function(e: Error)'
  );
  ts = ts.replace(
    /catch $$e$$/g,
    'catch (e: any)'
  );
  ts = ts.replace(
    /function$$event$$/g,
    'function(event: Event)'
  );
  ts = ts.replace(
    /addEventListener$$"(\w+)", function\(e$$/g,
    'addEventListener("$1", function(e: Event)'
  );

  // 4. Tipa variáveis comuns
  ts = ts.replace(
    /var email = \(document/g,
    'var email: string = (document'
  );
  ts = ts.replace(
    /var password = \(document/g,
    'var password: string = (document'
  );

  // 5. Importa types no topo
  var header = `// ═══════════════════════════════════════════
//  BR-GEEK — ${nome.replace('.js', '')} (TypeScript)
//  Convertido automaticamente de ${nome}
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

`;

  ts = header + ts;

  // Salva
  var nomeTs = nome.replace('.js', '.ts');
  var saida = path.join(pastaSaida, nomeTs);
  fs.writeFileSync(saida, ts);
  console.log('✅', path.relative(ROOT, saida));

  return { origem: caminho, saida: saida };
}

// ── Gerar tsconfig.json ──
function gerarTsConfig() {
  var config = {
    compilerOptions: {
      target: "ES2020",
      module: "ESNext",
      moduleResolution: "bundler",
      lib: ["ES2020", "DOM", "DOM.Iterable"],
      outDir: "./dist",
      rootDir: "./ts",
      strict: false,
      noImplicitAny: false,
      strictNullChecks: true,
      checkJs: false,
      allowJs: true,
      declaration: true,
      declarationMap: true,
      sourceMap: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true,
      isolatedModules: true,
      noEmit: true,
      paths: {
        "@/*": ["./ts/*"],
        "@types/*": ["./ts/types/*"]
      }
    },
    include: [
      "ts/**/*.ts",
      "ts/**/*.d.ts"
    ],
    exclude: [
      "node_modules",
      "dist"
    ]
  };

  fs.writeFileSync(
    path.join(ROOT, 'tsconfig.json'),
    JSON.stringify(config, null, 2)
  );
  console.log('✅ tsconfig.json criado!');
}

// ═══════════════════════════════════════
//  EXECUTAR
// ═══════════════════════════════════════
console.log('\n🚀 BR-GEEK — JS → TypeScript Migrator\n');

criarPastas();
gerarTypes();
gerarTsConfig();

var total = 0;

// Converte js/*.js
var jsFolder = path.join(ROOT, 'js');
if (fs.existsSync(jsFolder)) {
  fs.readdirSync(jsFolder).forEach(function(file) {
    if (file.endsWith('.js')) {
      converterArquivo(path.join(jsFolder, file), OUTPUT);
      total++;
    }
  });
}

// Converte js/pages/*.js
var pagesFolder = path.join(ROOT, 'js', 'pages');
if (fs.existsSync(pagesFolder)) {
  fs.readdirSync(pagesFolder).forEach(function(file) {
    if (file.endsWith('.js')) {
      converterArquivo(path.join(pagesFolder, file), path.join(OUTPUT, 'pages'));
      total++;
    }
  });
}

console.log('\n══════════════════════════════════════');
console.log('✅ Migração completa!');
console.log('📁 Arquivos TS criados em: ts/');
console.log('📁 Types em: ts/types/');
console.log('📄 tsconfig.json criado');
console.log('📊 ' + total + ' arquivos convertidos');
console.log('══════════════════════════════════════');
console.log('\n⚠️  Os originais NÃO foram alterados!');
console.log('⚠️  Revise os .ts antes de usar em produção.');
console.log('💡 Dica: npm install -D typescript && npx tsc --noEmit\n');