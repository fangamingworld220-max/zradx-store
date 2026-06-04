/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  walletBalance: number;
  role: 'user' | 'admin';
  isVerifiedSeller: boolean;
  createdAt: string;
  password?: string;
  username?: string;
}

export interface Game {
  id: string;
  name: string;
  categoryBannerUrl: string;
  categoryPhotoUrl: string;
  idFieldLabel: string; // e.g. "Player ID", "Character ID"
}

export interface TopUpPackage {
  id: string;
  gameId: string;
  name: string;
  price: number;
  discountPrice?: number;
  stock: number;
  unitType?: 'diamond' | 'uc' | 'gem' | 'pass' | 'membership';
  originalPriceLocal?: string;
  amountText?: string;
  bonusText?: string;
}

export interface AccountListing {
  id: string;
  gameId: string;
  title: string;
  description: string;
  level: number;
  skinsCount: number;
  heroesCount: number;
  rank: string;
  price: number;
  sellerUid: string;
  sellerName: string;
  status: 'pending' | 'active' | 'sold' | 'rejected';
  screenshots: string[];
  createdAt: string;
  isVerifiedSeller?: boolean; // badge
  availableFeatures?: string[];
  unavailableFeatures?: string[];
}

export interface Order {
  id: string;
  userUid: string;
  userEmail: string;
  type: 'topup' | 'account';
  targetGameId: string;
  targetPlayerId?: string; // for top-up
  packageName?: string; // for top-up
  listingTitle?: string; // for account
  pricePaid: number;
  status: 'pending' | 'completed' | 'refunded';
  createdAt: string;
  paymentScreenshot?: string;
}

export interface PromoCode {
  code: string;
  discountPercentage: number;
  maxDiscount: number;
  isActive: boolean;
}

export interface ChatMessage {
  id: string;
  userUid: string;
  sender: 'user' | 'admin' | 'system';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  userUid: string;
  type: 'deposit' | 'purchase' | 'refund';
  amount: number;
  description: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userUid: string | 'visitor';
  fullName: string;
  email: string;
  gameName: 'MLBB' | 'CoC' | 'Free Fire' | 'BGMI' | 'Other';
  playerId: string;
  orderId?: string;
  message: string;
  attachmentUrl?: string; // Data URL or placeholder
  status: 'open' | 'resolved' | 'processing';
  adminReply?: string;
  createdAt: string;
  deletedByAdmin?: boolean;
}

export interface SystemStats {
  totalSales: number;
  totalUsers: number;
  pendingOrders: number;
  revenue: number;
}
