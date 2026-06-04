/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, User as FirebaseUser } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, updateDoc, onSnapshot, addDoc, query, orderBy, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile, Game, TopUpPackage, AccountListing, Order, PromoCode, ChatMessage, WalletTransaction, SystemStats, SupportTicket } from '../types';

// Detect if config is still placeholder
const isPlaceholder = !firebaseConfig.apiKey || firebaseConfig.apiKey.includes('placeholder');

let db: any = null;
let auth: any = null;

if (!isPlaceholder) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    auth = getAuth(app);

    // Initial connection validation
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. Currently offline.");
        }
      }
    };
    testConnection();
  } catch (err) {
    console.error("Firebase failed to initialize with provided config, utilizing local store fallback.", err);
  }
}

// ----------------- LOCAL PERSISTENCE STORAGE FOR PREVIEW HANDLERS -----------------
const LOCAL_STORAGE_KEYS = {
  USERS: 'zradx_store_users',
  GAMES: 'zradx_store_games',
  PACKAGES: 'zradx_store_packages',
  LISTINGS: 'zradx_store_listings',
  ORDERS: 'zradx_store_orders',
  PROMOS: 'zradx_store_promos',
  MESSAGES: 'zradx_store_messages',
  TRANSACTIONS: 'zradx_store_transactions',
  CURRENT_USER: 'zradx_store_current',
  TICKETS: 'zradx_store_tickets',
};

// Initial Mocks for a lush, ready-to-use gaming ecosystem in the preview
const DEFAULT_GAMES: Game[] = [
  {
    id: 'mlbb',
    name: 'Mobile Legends',
    categoryBannerUrl: '/src/assets/images/regenerated_image_1780125451808.webp',
    categoryPhotoUrl: '/src/assets/images/regenerated_image_1780125451808.webp',
    idFieldLabel: 'User ID + Zone ID (e.g. 12345678 1234)',
  },
  {
    id: 'coc',
    name: 'Clash of Clans',
    categoryBannerUrl: '/src/assets/images/regenerated_image_1779869154743.jpg',
    categoryPhotoUrl: '/src/assets/images/regenerated_image_1779868847590.jpg',
    idFieldLabel: 'Player Tag (e.g. #9PJLRV2)',
  },
  {
    id: 'bgmi',
    name: 'BGMI Mobile',
    categoryBannerUrl: '/src/assets/images/bgmi_category_banner_1779877062062.png',
    categoryPhotoUrl: '/src/assets/images/regenerated_image_1779875974459.jpg',
    idFieldLabel: 'Character ID (e.g. 5123456789)',
  },
  {
    id: 'freefire',
    name: 'Free Fire',
    categoryBannerUrl: '/src/assets/images/freefire_banner_1779877555622.png',
    categoryPhotoUrl: '/src/assets/images/regenerated_image_1779868851938.avif',
    idFieldLabel: 'Undeclared Player ID (e.g. 987654321)',
  },
];

const DEFAULT_PACKAGES: TopUpPackage[] = [
  // MLBB (Mobile Legends: Bang Bang)
  { id: 'ml_p0', gameId: 'mlbb', name: '11 Diamonds', price: 20, discountPrice: 15, stock: 999, unitType: 'diamond', originalPriceLocal: '₹15', amountText: '11', bonusText: 'Diamonds' },
  { id: 'ml_p1', gameId: 'mlbb', name: '22 Diamonds', price: 40, discountPrice: 30, stock: 999, unitType: 'diamond', originalPriceLocal: '₹30', amountText: '22', bonusText: 'Diamonds' },
  { id: 'ml_p2', gameId: 'mlbb', name: '44 Diamonds', price: 60, discountPrice: 45, stock: 999, unitType: 'diamond', originalPriceLocal: '₹45', amountText: '44', bonusText: 'Diamonds' },
  { id: 'ml_p3', gameId: 'mlbb', name: '86 Diamonds', price: 110, discountPrice: 85, stock: 999, unitType: 'diamond', originalPriceLocal: '₹85', amountText: '86', bonusText: 'Diamonds' },
  { id: 'ml_p4', gameId: 'mlbb', name: '172 Diamonds', price: 210, discountPrice: 165, stock: 999, unitType: 'diamond', originalPriceLocal: '₹165', amountText: '172', bonusText: 'Diamonds' },
  { id: 'ml_p5', gameId: 'mlbb', name: '257 Diamonds', price: 300, discountPrice: 240, stock: 999, unitType: 'diamond', originalPriceLocal: '₹240', amountText: '257', bonusText: 'Diamonds' },
  { id: 'ml_p6', gameId: 'mlbb', name: '344 Diamonds', price: 400, discountPrice: 320, stock: 999, unitType: 'diamond', originalPriceLocal: '₹320', amountText: '344', bonusText: 'Diamonds' },
  { id: 'ml_p7', gameId: 'mlbb', name: '514 Diamonds', price: 560, discountPrice: 450, stock: 999, unitType: 'diamond', originalPriceLocal: '₹450', amountText: '514', bonusText: 'Diamonds' },
  { id: 'ml_p8', gameId: 'mlbb', name: '706 Diamonds', price: 770, discountPrice: 620, stock: 999, unitType: 'diamond', originalPriceLocal: '₹620', amountText: '706', bonusText: 'Diamonds' },
  { id: 'ml_p9', gameId: 'mlbb', name: '878 Diamonds', price: 970, discountPrice: 780, stock: 999, unitType: 'diamond', originalPriceLocal: '₹780', amountText: '878', bonusText: 'Diamonds' },
  { id: 'ml_p10', gameId: 'mlbb', name: '1412 Diamonds', price: 1500, discountPrice: 1200, stock: 999, unitType: 'diamond', originalPriceLocal: '₹1200', amountText: '1412', bonusText: 'Diamonds' },
  { id: 'ml_ps', gameId: 'mlbb', name: 'Weekly Pass', price: 220, discountPrice: 180, stock: 999, unitType: 'pass', originalPriceLocal: '₹180', amountText: 'Weekly', bonusText: 'Pass' },

  // COC (Clash of Clans)
  { id: 'coc_p1', gameId: 'coc', name: '80 Gems', price: 120, discountPrice: 99, stock: 999, unitType: 'gem', originalPriceLocal: '₹99', amountText: '80', bonusText: 'Gems' },
  { id: 'coc_p2', gameId: 'coc', name: '500 Gems', price: 520, discountPrice: 449, stock: 999, unitType: 'gem', originalPriceLocal: '₹449', amountText: '500', bonusText: 'Gems' },
  { id: 'coc_p3', gameId: 'coc', name: '1200 Gems', price: 1050, discountPrice: 899, stock: 999, unitType: 'gem', originalPriceLocal: '₹899', amountText: '1200', bonusText: 'Gems' },
  { id: 'coc_p4', gameId: 'coc', name: '2500 Gems', price: 2100, discountPrice: 1799, stock: 999, unitType: 'gem', originalPriceLocal: '₹1799', amountText: '2500', bonusText: 'Gems' },
  { id: 'coc_p5', gameId: 'coc', name: '6500 Gems', price: 5200, discountPrice: 4499, stock: 999, unitType: 'gem', originalPriceLocal: '₹4499', amountText: '6500', bonusText: 'Gems' },
  { id: 'coc_p6', gameId: 'coc', name: '14000 Gems', price: 9900, discountPrice: 8499, stock: 999, unitType: 'gem', originalPriceLocal: '₹8499', amountText: '14000', bonusText: 'Gems' },

  // BGMI (Battlegrounds Mobile India)
  { id: 'bgmi_p1', gameId: 'bgmi', name: '60 UC', price: 99, discountPrice: 79, stock: 999, unitType: 'uc', originalPriceLocal: '₹79', amountText: '60', bonusText: 'UC' },
  { id: 'bgmi_p2', gameId: 'bgmi', name: '325 UC', price: 450, discountPrice: 379, stock: 999, unitType: 'uc', originalPriceLocal: '₹379', amountText: '325', bonusText: 'UC' },
  { id: 'bgmi_p3', gameId: 'bgmi', name: '660 UC', price: 890, discountPrice: 749, stock: 999, unitType: 'uc', originalPriceLocal: '₹749', amountText: '660', bonusText: 'UC' },
  { id: 'bgmi_p4', gameId: 'bgmi', name: '1800 UC', price: 2199, discountPrice: 1899, stock: 999, unitType: 'uc', originalPriceLocal: '₹1899', amountText: '1800', bonusText: 'UC' },
  { id: 'bgmi_p5', gameId: 'bgmi', name: '3850 UC', price: 4499, discountPrice: 3899, stock: 999, unitType: 'uc', originalPriceLocal: '₹3899', amountText: '3850', bonusText: 'UC' },
  { id: 'bgmi_p6', gameId: 'bgmi', name: '8100 UC', price: 8599, discountPrice: 7499, stock: 999, unitType: 'uc', originalPriceLocal: '₹7499', amountText: '8100', bonusText: 'UC' },

  // Free Fire
  { id: 'ff_p1', gameId: 'freefire', name: '100 Diamonds', price: 160, discountPrice: 140, stock: 999, unitType: 'diamond', originalPriceLocal: '₹140', amountText: '100', bonusText: 'Diamonds' },
  { id: 'ff_p2', gameId: 'freefire', name: '210 Diamonds', price: 320, discountPrice: 280, stock: 999, unitType: 'diamond', originalPriceLocal: '₹280', amountText: '210', bonusText: 'Diamonds' },
  { id: 'ff_p3', gameId: 'freefire', name: '530 Diamonds', price: 780, discountPrice: 680, stock: 999, unitType: 'diamond', originalPriceLocal: '₹680', amountText: '530', bonusText: 'Diamonds' },
  { id: 'ff_p4', gameId: 'freefire', name: '1080 Diamonds', price: 1550, discountPrice: 1350, stock: 999, unitType: 'diamond', originalPriceLocal: '₹1350', amountText: '1080', bonusText: 'Diamonds' },
  { id: 'ff_p5', gameId: 'freefire', name: '2200 Diamonds', price: 3100, discountPrice: 2700, stock: 999, unitType: 'diamond', originalPriceLocal: '₹2700', amountText: '2200', bonusText: 'Diamonds' },
  { id: 'ff_p6', gameId: 'freefire', name: '4450 Diamonds', price: 6500, discountPrice: 5900, stock: 999, unitType: 'diamond', originalPriceLocal: '₹5900', amountText: '4450', bonusText: 'Diamonds' },
  { id: 'ff_p7', gameId: 'freefire', name: '6900 Diamonds', price: 9900, discountPrice: 8900, stock: 999, unitType: 'diamond', originalPriceLocal: '₹8900', amountText: '6900', bonusText: 'Diamonds' },
];

const DEFAULT_LISTINGS: AccountListing[] = [
  {
    id: 'acc_ml_1',
    gameId: 'mlbb',
    title: 'Mythical Glory Tier account - Max Emblems, 142 skins',
    description: 'Beautiful MLBB account featuring rare Collector and Aspirants skin lines. Standard verified seller account check active.',
    level: 78,
    skinsCount: 142,
    heroesCount: 110,
    rank: 'Mythical Glory 75★',
    price: 14999.00,
    sellerUid: 'seller_mike',
    sellerName: 'ProGamerMike',
    status: 'active',
    screenshots: [
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80'
    ],
    createdAt: new Date().toISOString(),
    isVerifiedSeller: true,
  },
  {
    id: 'acc_coc_1',
    gameId: 'coc',
    title: 'Town Hall 15 Max Base - level 245 - 6 Builders ready',
    description: 'Fully optimized layouts. Level 245, Max level heroes, standard high tier clan badge. Fully secure email link.',
    level: 245,
    skinsCount: 22,
    heroesCount: 4,
    rank: 'TH15 Maxed',
    price: 19999.00,
    sellerUid: 'seller_john',
    sellerName: 'ClashLegend',
    status: 'active',
    screenshots: [
      'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80'
    ],
    createdAt: new Date().toISOString(),
    isVerifiedSeller: true,
  },
  {
    id: 'acc_bgmi_1',
    gameId: 'bgmi',
    title: 'Conqueror Tier S19 ID - M416 Glacier Level 5',
    description: 'Special BGMI account with top tier elite pass sets, level 5 customizable M416 glacier weapon skin, dynamic matching frames.',
    level: 68,
    skinsCount: 84,
    heroesCount: 2,
    rank: 'Conqueror S19',
    price: 24999.00,
    sellerUid: 'seller_steve',
    sellerName: 'GlacierKing',
    status: 'pending',
    screenshots: [
      'https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&w=600&q=80'
    ],
    createdAt: new Date().toISOString(),
    isVerifiedSeller: false,
  }
];

const DEFAULT_PROMOS: PromoCode[] = [
  { code: 'WCGAME5', discountPercentage: 5, maxDiscount: 200, isActive: true },
  { code: 'NEONPLAY', discountPercentage: 15, maxDiscount: 750, isActive: true },
];

const DEFAULT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    userUid: 'visitor',
    sender: 'system',
    senderName: 'ZRADX Bot',
    text: 'Welcome to ZRADX STORE. Enter a message and our support agents are standing by to guide you in the live game marketplace!',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  }
];

// Seed storage utility
const getStoreItem = <T>(key: string, defaultVal: T): T => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultVal));
    return defaultVal;
  }
  return JSON.parse(data);
};

const setStoreItem = <T>(key: string, val: T): void => {
  localStorage.setItem(key, JSON.stringify(val));
};

// Seed databases if they mismatch or empty
export const seedLocalStorage = () => {
  getStoreItem(LOCAL_STORAGE_KEYS.GAMES, DEFAULT_GAMES);
  getStoreItem(LOCAL_STORAGE_KEYS.PACKAGES, DEFAULT_PACKAGES);
  getStoreItem(LOCAL_STORAGE_KEYS.LISTINGS, DEFAULT_LISTINGS);
  getStoreItem(LOCAL_STORAGE_KEYS.PROMOS, DEFAULT_PROMOS);
  getStoreItem(LOCAL_STORAGE_KEYS.MESSAGES, DEFAULT_MESSAGES);
  
  // Set up standard bootstrapped developer as ADMIN
  const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
  const developerEmail = 'shbubaneshori@gmail.com';
  const devIndex = users.findIndex(u => u.email.toLowerCase() === developerEmail.toLowerCase());
  
  if (devIndex === -1) {
    const devUser: UserProfile = {
      uid: 'dev_admin_uid',
      email: developerEmail,
      username: 'shbubaneshori',
      password: 'Libprogaming1257.next',
      displayName: 'ZRADX Owner',
      walletBalance: 5000,
      role: 'admin',
      isVerifiedSeller: true,
      createdAt: new Date().toISOString()
    };
    users.push(devUser);
    setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);
  } else {
    // Synchronize the requested secure credentials
    users[devIndex].password = 'Libprogaming1257.next';
    users[devIndex].role = 'admin';
    users[devIndex].username = 'shbubaneshori';
    users[devIndex].isVerifiedSeller = true;
    if (users[devIndex].walletBalance < 5000) {
      users[devIndex].walletBalance = 5000;
    }
    setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);
  }
};

// Execute initial seed immediately on import
seedLocalStorage();

// Unified Store Controller
class UnifiedStore {
  private listeners: (() => void)[] = [];

  subscribe(callback: () => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notify() {
    this.listeners.forEach(l => l());
  }

  // --- AUTH SERVICES ---
  async loginOrSignup(email: string, displayName: string = 'Gamer'): Promise<UserProfile> {
    const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
    const lowercaseEmail = email.toLowerCase();
    
    // Auto Admin Bootstrapping for developer
    const developerEmail = 'shbubaneshori@gmail.com';
    const isDev = lowercaseEmail === developerEmail.toLowerCase();
    
    let user = users.find(u => u.email.toLowerCase() === lowercaseEmail);
    
    if (!user) {
      user = {
        uid: isDev ? 'dev_admin_uid' : 'user_' + Math.random().toString(36).substring(7),
        email: lowercaseEmail,
        displayName: displayName || email.split('@')[0],
        walletBalance: isDev ? 5000 : 100, // Free rewards for signing up!
        role: isDev ? 'admin' : 'user',
        isVerifiedSeller: isDev,
        createdAt: new Date().toISOString(),
        username: lowercaseEmail.split('@')[0],
        password: isDev ? 'Libprogaming1257.next' : 'Password@123'
      };
      users.push(user);
      setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);
    }
    
    setStoreItem(LOCAL_STORAGE_KEYS.CURRENT_USER, user);
    this.notify();
    return user;
  }

  async registerWithPassword(email: string, username: string, passwordText: string, displayNameText: string, customRole?: 'user' | 'admin'): Promise<UserProfile> {
    const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
    const lowercaseEmail = email.toLowerCase().trim();
    const lowercaseUsername = username.toLowerCase().trim();

    if (users.some(u => u.email.toLowerCase() === lowercaseEmail)) {
      throw new Error("Email address already registered. Kindly use login instead.");
    }
    if (users.some(u => u.username && u.username.toLowerCase() === lowercaseUsername)) {
      throw new Error("Username already taken. Please input a different username.");
    }

    // Mix of character types validation (letters & numbers mix, >= 8 chars)
    if (passwordText.length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }
    const hasLetter = /[a-zA-Z]/.test(passwordText);
    const hasNumber = /[0-9]/.test(passwordText);
    if (!hasLetter || !hasNumber) {
      throw new Error("Password must contain a mix of letters and numbers.");
    }

    const developerEmail = 'shbubaneshori@gmail.com';
    const isDev = lowercaseEmail === developerEmail.toLowerCase();
    const assignedRole = customRole || (isDev ? 'admin' : 'user');

    const user: UserProfile = {
      uid: isDev ? 'dev_admin_uid' : 'user_' + Math.random().toString(36).substring(7),
      email: lowercaseEmail,
      displayName: displayNameText.trim() || username.trim(),
      username: lowercaseUsername,
      password: passwordText,
      walletBalance: isDev ? 5000 : (assignedRole === 'admin' ? 2000 : 100), // Admins get more sandbox funds!
      role: assignedRole,
      isVerifiedSeller: assignedRole === 'admin',
      createdAt: new Date().toISOString()
    };

    users.push(user);
    setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);
    setStoreItem(LOCAL_STORAGE_KEYS.CURRENT_USER, user);
    this.notify();
    return user;
  }

  async loginWithPassword(identifier: string, passwordText: string): Promise<UserProfile> {
    const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
    const checkedId = identifier.toLowerCase().trim();

    const user = users.find(u => {
      const emailMatches = u.email.toLowerCase() === checkedId;
      const usernameMatches = u.username && u.username.toLowerCase() === checkedId;
      if (emailMatches) return true;
      if (usernameMatches) {
        // Admins are strictly prohibited from signing in using their username; they must use their email address
        if (u.role === 'admin') {
          return false;
        }
        return true;
      }
      return false;
    });

    if (!user) {
      throw new Error("Invalid Email or Password");
    }

    // Verify Password if setup
    const storedPass = user.password;
    if (storedPass !== passwordText) {
      throw new Error("Invalid Email or Password");
    }

    setStoreItem(LOCAL_STORAGE_KEYS.CURRENT_USER, user);
    this.notify();
    return user;
  }

  async resetUserPassword(email: string, passwordText: string): Promise<void> {
    const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
    const lowercaseEmail = email.toLowerCase().trim();

    const idx = users.findIndex(u => u.email.toLowerCase() === lowercaseEmail);
    if (idx === -1) {
      throw new Error("Email not registered in the system.");
    }

    if (passwordText.length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }
    const hasLetter = /[a-zA-Z]/.test(passwordText);
    const hasNumber = /[0-9]/.test(passwordText);
    if (!hasLetter || !hasNumber) {
      throw new Error("Password must contain a mix of letters and numbers.");
    }

    users[idx].password = passwordText;
    setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);

    // Update current user if matching
    const curr = this.getCurrentUser();
    if (curr && curr.email.toLowerCase() === lowercaseEmail) {
      curr.password = passwordText;
      setStoreItem(LOCAL_STORAGE_KEYS.CURRENT_USER, curr);
    }
    this.notify();
  }

  getCurrentUser(): UserProfile | null {
    return getStoreItem<UserProfile | null>(LOCAL_STORAGE_KEYS.CURRENT_USER, null);
  }

  async loginWithGoogle(): Promise<UserProfile> {
    if (!isPlaceholder && auth) {
      try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        const fbUser = result.user;
        if (fbUser && fbUser.email) {
          // Synchronize with local store / Firestore
          const profile = await this.loginOrSignup(fbUser.email, fbUser.displayName || 'Gamer');
          return profile;
        }
        throw new Error("No user email returned from Google oauth session.");
      } catch (err: any) {
        console.error("Firebase Auth Google sign in popup failed:", err);
        throw err;
      }
    } else {
      // Offline fallback / placeholder mode
      await new Promise(resolve => setTimeout(resolve, 800));
      const profile = await this.loginOrSignup('gamer.zradx@gmail.com', 'ZRADX Gamer');
      return profile;
    }
  }

  signOut() {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.CURRENT_USER);
    this.notify();
  }

  async addWalletBalance(uid: string, amount: number): Promise<UserProfile | null> {
    const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
    const idx = users.findIndex(u => u.uid === uid);
    if (idx !== -1) {
      users[idx].walletBalance += amount;
      setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);
      
      const curr = this.getCurrentUser();
      if (curr && curr.uid === uid) {
        curr.walletBalance = users[idx].walletBalance;
        setStoreItem(LOCAL_STORAGE_KEYS.CURRENT_USER, curr);
      }
      
      // Log wallet transaction
      this.addWalletTransaction(uid, {
        id: 'w_tx_' + Date.now().toString(36),
        userUid: uid,
        type: 'deposit',
        amount: amount,
        description: `Deposited ₹${amount.toFixed(2)} to ZRADX Wallet`,
        createdAt: new Date().toISOString()
      });

      this.notify();
      return users[idx];
    }
    return null;
  }

  // --- WALLET ---
  getWalletTransactions(uid: string): WalletTransaction[] {
    const txs = getStoreItem<WalletTransaction[]>(LOCAL_STORAGE_KEYS.TRANSACTIONS, []);
    return txs.filter(t => t.userUid === uid).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  }

  addWalletTransaction(uid: string, tx: WalletTransaction) {
    const txs = getStoreItem<WalletTransaction[]>(LOCAL_STORAGE_KEYS.TRANSACTIONS, []);
    txs.push(tx);
    setStoreItem(LOCAL_STORAGE_KEYS.TRANSACTIONS, txs);
    this.notify();
  }

  // --- GAMES CRUD ---
  getGames(): Game[] {
    return getStoreItem<Game[]>(LOCAL_STORAGE_KEYS.GAMES, []);
  }

  addGame(game: Game) {
    const games = this.getGames();
    games.push(game);
    setStoreItem(LOCAL_STORAGE_KEYS.GAMES, games);
    this.notify();
  }

  editGame(updated: Game) {
    const games = this.getGames();
    const idx = games.findIndex(g => g.id === updated.id);
    if (idx !== -1) {
      games[idx] = updated;
      setStoreItem(LOCAL_STORAGE_KEYS.GAMES, games);
      this.notify();
    }
  }

  deleteGame(gameId: string) {
    const games = this.getGames();
    const updatedGames = games.filter(g => g.id !== gameId);
    setStoreItem(LOCAL_STORAGE_KEYS.GAMES, updatedGames);

    // Also delete associated packages to prevent orphans
    const pkgs = this.getPackages();
    const updatedPkgs = pkgs.filter(p => p.gameId !== gameId);
    setStoreItem(LOCAL_STORAGE_KEYS.PACKAGES, updatedPkgs);

    this.notify();
  }

  // --- PACKAGES CRUD ---
  getPackages(): TopUpPackage[] {
    return getStoreItem<TopUpPackage[]>(LOCAL_STORAGE_KEYS.PACKAGES, []);
  }

  addPackage(pkg: TopUpPackage) {
    const pkgs = this.getPackages();
    pkgs.push(pkg);
    setStoreItem(LOCAL_STORAGE_KEYS.PACKAGES, pkgs);
    this.notify();
  }

  editPackage(updated: TopUpPackage) {
    const pkgs = this.getPackages();
    const idx = pkgs.findIndex(p => p.id === updated.id);
    if (idx !== -1) {
      pkgs[idx] = updated;
      setStoreItem(LOCAL_STORAGE_KEYS.PACKAGES, pkgs);
      this.notify();
    }
  }

  deletePackage(pkgId: string) {
    const pkgs = this.getPackages();
    const list = pkgs.filter(p => p.id !== pkgId);
    setStoreItem(LOCAL_STORAGE_KEYS.PACKAGES, list);
    this.notify();
  }

  // --- ACCOUNT MARKETPLACE ---
  getListings(): AccountListing[] {
    return getStoreItem<AccountListing[]>(LOCAL_STORAGE_KEYS.LISTINGS, []);
  }

  addListing(listing: AccountListing) {
    const list = this.getListings();
    list.push(listing);
    setStoreItem(LOCAL_STORAGE_KEYS.LISTINGS, list);
    this.notify();
  }

  editListing(updated: AccountListing) {
    const list = this.getListings();
    const idx = list.findIndex(l => l.id === updated.id);
    if (idx !== -1) {
      list[idx] = updated;
      setStoreItem(LOCAL_STORAGE_KEYS.LISTINGS, list);
      this.notify();
    }
  }

  updateListingStatus(listingId: string, status: 'pending' | 'active' | 'sold' | 'rejected') {
    const list = this.getListings();
    const idx = list.findIndex(l => l.id === listingId);
    if (idx !== -1) {
      list[idx].status = status;
      // sync seller verification toggle for aesthetic completeness
      if (status === 'active') {
        const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
        const sellerIdx = users.findIndex(u => u.uid === list[idx].sellerUid);
        if (sellerIdx !== -1) {
          list[idx].isVerifiedSeller = users[sellerIdx].isVerifiedSeller;
        }
      }
      setStoreItem(LOCAL_STORAGE_KEYS.LISTINGS, list);
      this.notify();
    }
  }

  deleteListing(listingId: string) {
    const list = this.getListings();
    const filtered = list.filter(l => l.id !== listingId);
    setStoreItem(LOCAL_STORAGE_KEYS.LISTINGS, filtered);
    this.notify();
  }

  updateListingScreenshot(listingId: string, screenshots: string[]) {
    const list = this.getListings();
    const idx = list.findIndex(l => l.id === listingId);
    if (idx !== -1) {
      list[idx].screenshots = screenshots;
      setStoreItem(LOCAL_STORAGE_KEYS.LISTINGS, list);
      this.notify();
    }
  }

  // --- ORDERS ---
  getOrders(): Order[] {
    return getStoreItem<Order[]>(LOCAL_STORAGE_KEYS.ORDERS, []);
  }

  addOrder(order: Order) {
    const list = this.getOrders();
    list.push(order);
    setStoreItem(LOCAL_STORAGE_KEYS.ORDERS, list);
    
    // If purchasing an account listing, set listing status to sold
    if (order.type === 'account' && order.targetPlayerId) {
      this.updateListingStatus(order.targetPlayerId, 'sold');
    }

    // Deduct from wallet balance
    const user = this.getCurrentUser();
    if (user) {
      const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
      const idx = users.findIndex(u => u.uid === user.uid);
      if (idx !== -1) {
        users[idx].walletBalance -= order.pricePaid;
        setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);
        user.walletBalance = users[idx].walletBalance;
        setStoreItem(LOCAL_STORAGE_KEYS.CURRENT_USER, user);
      }
      
      // Log wallet tx with purchase tag
      this.addWalletTransaction(user.uid, {
        id: 'w_tx_' + Date.now().toString(36),
        userUid: user.uid,
        type: 'purchase',
        amount: order.pricePaid,
        description: `Purchased ${order.type === 'topup' ? order.packageName : order.listingTitle}`,
        createdAt: new Date().toISOString()
      });
    }

    this.notify();
  }

  updateOrderStatus(orderId: string, status: 'pending' | 'completed' | 'refunded') {
    const list = this.getOrders();
    const idx = list.findIndex(o => o.id === orderId);
    if (idx !== -1) {
      const oldStatus = list[idx].status;
      list[idx].status = status;
      setStoreItem(LOCAL_STORAGE_KEYS.ORDERS, list);

      // Refund transaction handlers
      if (status === 'refunded' && oldStatus !== 'refunded') {
        const order = list[idx];
        const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
        const userIdx = users.findIndex(u => u.uid === order.userUid);
        if (userIdx !== -1) {
          users[userIdx].walletBalance += order.pricePaid;
          setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);
          
          const current = this.getCurrentUser();
          if (current && current.uid === order.userUid) {
            current.walletBalance = users[userIdx].walletBalance;
            setStoreItem(LOCAL_STORAGE_KEYS.CURRENT_USER, current);
          }
          
          this.addWalletTransaction(order.userUid, {
            id: 'w_tx_rf_' + Date.now().toString(36),
            userUid: order.userUid,
            type: 'refund',
            amount: order.pricePaid,
            description: `Refunded ₹${order.pricePaid} for Order #${order.id.slice(0, 6)}`,
            createdAt: new Date().toISOString()
          });
        }
      }
      this.notify();
    }
  }

  deleteOrder(orderId: string) {
    const list = this.getOrders();
    const filtered = list.filter(o => o.id !== orderId);
    setStoreItem(LOCAL_STORAGE_KEYS.ORDERS, filtered);
    this.notify();
  }

  // --- PROMO CODES ---
  getPromos(): PromoCode[] {
    const list = getStoreItem<PromoCode[]>(LOCAL_STORAGE_KEYS.PROMOS, []);
    return list.filter(p => p.code !== 'ZRADX10');
  }

  addPromo(promo: PromoCode) {
    const list = this.getPromos();
    list.push(promo);
    setStoreItem(LOCAL_STORAGE_KEYS.PROMOS, list);
    this.notify();
  }

  // --- LIVE CHAT SYSTEM ---
  getChat(userUid: string): ChatMessage[] {
    const msgs = getStoreItem<ChatMessage[]>(LOCAL_STORAGE_KEYS.MESSAGES, []);
    return msgs.filter(m => m.userUid === userUid || m.userUid === 'all' || userUid === 'admin_uid');
  }

  async sendChatMessage(userUid: string, text: string, senderName: string, senderRole: 'user' | 'admin') {
    const msgs = getStoreItem<ChatMessage[]>(LOCAL_STORAGE_KEYS.MESSAGES, []);
    const newMsg: ChatMessage = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(4),
      userUid,
      sender: senderRole,
      senderName,
      text,
      createdAt: new Date().toISOString()
    };
    msgs.push(newMsg);
    setStoreItem(LOCAL_STORAGE_KEYS.MESSAGES, msgs);
    this.notify();

    // Trigger dynamic chatbot automatic responses if user is talking to system
    if (senderRole === 'user') {
      setTimeout(() => {
        let answer = "Thank you for contacting ZRADX Support! An esports customer service agent is currently checking your request. Feel free to leave details like your Order ID.";
        const normalized = text.toLowerCase();
        
        if (normalized.includes('mlbb') || normalized.includes('diamond')) {
          answer = "Looking to buy MLBB Diamonds? Select Mobile Legends from our top-up section, enter your Game ID + Zone details, select a package, and click purchase. Topups process securely instantly!";
        } else if (normalized.includes('refund') || normalized.includes('cancel')) {
          answer = "Orders can be instantly refunded by admins into your wallet if delivery is not initiated. Please drop your Order ID, and an administrator will process it shortly.";
        } else if (normalized.includes('sell') || normalized.includes('account')) {
          answer = "You can sell accounts on ZRADX easily! Click your User Dashboard profile, select 'Sell Gaming Account', enter rank, skin counts, set price, and upload a screen layout. Standard accounts undergo strict verification.";
        } else if (normalized.includes('coupon') || normalized.includes('promo')) {
          answer = "Try using the discount coupon code 'NEONPLAY' on check-out to get a 10% instant discount across gaming accounts and top-up UC packages!";
        } else if (normalized.includes('hello') || normalized.includes('hey')) {
          answer = "Hey Gamer! Welcome to ZRADX STORE. How can we elevate your gaming experience with top-ups or accounts today?";
        }

        const autoResponse: ChatMessage = {
          id: 'msg_bot_' + Date.now(),
          userUid,
          sender: 'system',
          senderName: 'ZRADX Bot Coordinator',
          text: answer,
          createdAt: new Date().toISOString()
        };
        const activeMsgs = getStoreItem<ChatMessage[]>(LOCAL_STORAGE_KEYS.MESSAGES, []);
        activeMsgs.push(autoResponse);
        setStoreItem(LOCAL_STORAGE_KEYS.MESSAGES, activeMsgs);
        this.notify();
      }, 1000);
    }
  }

  // --- USER CONTROLS BY ADMIN ---
  getUsers(): UserProfile[] {
    return getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
  }

  toggleSellerVerification(uid: string) {
    const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
    const idx = users.findIndex(u => u.uid === uid);
    if (idx !== -1) {
      users[idx].isVerifiedSeller = !users[idx].isVerifiedSeller;
      setStoreItem(LOCAL_STORAGE_KEYS.USERS, users);
      
      const current = this.getCurrentUser();
      if (current && current.uid === uid) {
        current.isVerifiedSeller = users[idx].isVerifiedSeller;
        setStoreItem(LOCAL_STORAGE_KEYS.CURRENT_USER, current);
      }
      this.notify();
    }
  }

  // --- SUPPORT TICKETS ---
  getTickets(userUid?: string): SupportTicket[] {
    const list = getStoreItem<SupportTicket[]>(LOCAL_STORAGE_KEYS.TICKETS, []);
    if (userUid && userUid !== 'admin_uid' && userUid !== 'dev_admin_uid') {
      return list.filter(t => t.userUid === userUid || t.email === this.getCurrentUser()?.email);
    }
    // For admin view, filter out tickets that have been soft-deleted by admin
    return list.filter(t => !t.deletedByAdmin);
  }

  submitTicket(ticket: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>): SupportTicket {
    const list = getStoreItem<SupportTicket[]>(LOCAL_STORAGE_KEYS.TICKETS, []);
    const newTicket: SupportTicket = {
      ...ticket,
      id: 'ticket_' + Math.random().toString(36).substring(2, 9),
      status: 'open',
      createdAt: new Date().toISOString()
    };
    list.push(newTicket);
    setStoreItem(LOCAL_STORAGE_KEYS.TICKETS, list);
    this.notify();
    return newTicket;
  }

  updateTicketStatus(ticketId: string, status: 'open' | 'resolved' | 'processing', adminReply?: string) {
    const list = getStoreItem<SupportTicket[]>(LOCAL_STORAGE_KEYS.TICKETS, []);
    const idx = list.findIndex(t => t.id === ticketId);
    if (idx !== -1) {
      list[idx].status = status;
      if (adminReply !== undefined) {
        list[idx].adminReply = adminReply;
      }
      setStoreItem(LOCAL_STORAGE_KEYS.TICKETS, list);
      this.notify();
    }
  }

  deleteTicket(ticketId: string) {
    const list = getStoreItem<SupportTicket[]>(LOCAL_STORAGE_KEYS.TICKETS, []);
    const idx = list.findIndex(t => t.id === ticketId);
    if (idx !== -1) {
      list[idx].deletedByAdmin = true;
      setStoreItem(LOCAL_STORAGE_KEYS.TICKETS, list);
      this.notify();
    }
  }

  // --- ADMIN STATISTICAL ENGINE ---
  getSystemAnalytics(): SystemStats {
    const orders = this.getOrders();
    const users = getStoreItem<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
    
    const completedOrders = orders.filter(o => o.status === 'completed');
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    
    // Total revenue sum
    const totalSales = orders.length;
    const revenue = completedOrders.reduce((sum, o) => sum + o.pricePaid, 0);

    return {
      totalSales,
      totalUsers: users.length,
      pendingOrders,
      revenue
    };
  }
}

export const store = new UnifiedStore();
export { isPlaceholder };
