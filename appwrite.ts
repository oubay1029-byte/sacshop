import { Client, Databases, ID, Query, Account } from 'appwrite';

// Appwrite Configuration
const APPWRITE_CONFIG = {
  endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1',
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID || '6a157574001178567738',
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID || '6a1577f40024ee750e50',
  collections: {
    users: 'users',
    messages: 'messages',
    deposits: 'deposits',
    investments: 'investments',
    withdrawals: 'withdrawals',
    tasks: 'tasks',
    completedTasks: 'completed_tasks',
    settings: 'settings',
  },
};

// Collection IDs
export const COLLECTION_IDS = {
  USERS: 'users',
  MESSAGES: 'messages',
  DEPOSITS: 'deposits',
  INVESTMENTS: 'investments',
  WITHDRAWALS: 'withdrawals',
  TASKS: 'tasks',
  COMPLETED_TASKS: 'completed_tasks',
  SETTINGS: 'settings',
};

class AppwriteService {
  private client: Client;
  private databases: Databases;
  private account: Account;

  constructor() {
    this.client = new Client()
      .setEndpoint(APPWRITE_CONFIG.endpoint)
      .setProject(APPWRITE_CONFIG.projectId);

    this.databases = new Databases(this.client);
    this.account = new Account(this.client);
  }

  // ============= USERS =============

  async getAllUsers(): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.USERS,
        [Query.limit(500)]
      );
      return response.documents.map(doc => this.documentToUser(doc));
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  }

  async getUserByPhone(phone: string): Promise<any | null> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.USERS,
        [Query.equal('phone', phone), Query.limit(1)]
      );
      if (response.documents.length > 0) {
        return this.documentToUser(response.documents[0]);
      }
      return null;
    } catch (error) {
      console.error('Error fetching user by phone:', error);
      return null;
    }
  }

  async getUserById(userId: string): Promise<any | null> {
    try {
      const response = await this.databases.getDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.USERS,
        userId
      );
      return this.documentToUser(response);
    } catch (error) {
      console.error('Error fetching user by id:', error);
      return null;
    }
  }

  async getUserByReferralCode(referralCode: string): Promise<any | null> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.USERS,
        [Query.equal('referralCode', referralCode), Query.limit(1)]
      );
      if (response.documents.length > 0) {
        return this.documentToUser(response.documents[0]);
      }
      return null;
    } catch (error) {
      console.error('Error fetching user by referral code:', error);
      return null;
    }
  }

  async createUser(userData: {
    phone: string;
    password: string;
    referralCode: string;
    referredBy?: string;
  }): Promise<any | null> {
    try {
      const response = await this.databases.createDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.USERS,
        ID.unique(),
        {
          ...userData,
          referrals: [],
          referralEarnings: 0,
          balance: 0,
          completedTasks: [],
          role: 'user',
          isBlocked: false,
          storeType: null,
          dailyEarnings: 0,
          lastProfitDate: null,
          createdAt: new Date().toISOString(),
        }
      );
      return this.documentToUser(response);
    } catch (error) {
      console.error('Error creating user:', error);
      return null;
    }
  }

  async updateUser(userId: string, updates: any): Promise<any | null> {
    try {
      const response = await this.databases.updateDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.USERS,
        userId,
        updates
      );
      return this.documentToUser(response);
    } catch (error) {
      console.error('Error updating user:', error);
      return null;
    }
  }

  async deleteUser(userId: string): Promise<boolean> {
    try {
      await this.databases.deleteDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.USERS,
        userId
      );
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  }

  // ============= MESSAGES =============

  async getAllMessages(): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.MESSAGES,
        [Query.limit(500), Query.orderDesc('createdAt')]
      );
      return response.documents.map(doc => this.documentToMessage(doc));
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  }

  async getMessagesForUser(userId: string): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.MESSAGES,
        [
          Query.or([
            Query.equal('toUserId', userId),
            Query.equal('fromUserId', userId),
          ]),
          Query.orderDesc('createdAt'),
          Query.limit(500),
        ]
      );
      return response.documents.map(doc => this.documentToMessage(doc));
    } catch (error) {
      console.error('Error fetching messages for user:', error);
      return [];
    }
  }

  async sendMessage(messageData: {
    fromUserId: string;
    toUserId: string;
    content: string;
    type?: 'user' | 'admin';
  }): Promise<any | null> {
    try {
      const response = await this.databases.createDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.MESSAGES,
        ID.unique(),
        {
          ...messageData,
          type: messageData.type || 'user',
          status: 'unread',
          createdAt: new Date().toISOString(),
        }
      );
      return this.documentToMessage(response);
    } catch (error) {
      console.error('Error sending message:', error);
      return null;
    }
  }

  async updateMessage(messageId: string, updates: any): Promise<any | null> {
    try {
      const response = await this.databases.updateDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.MESSAGES,
        messageId,
        updates
      );
      return this.documentToMessage(response);
    } catch (error) {
      console.error('Error updating message:', error);
      return null;
    }
  }

  // ============= DEPOSITS =============

  async getAllDeposits(): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.DEPOSITS,
        [Query.limit(500), Query.orderDesc('createdAt')]
      );
      return response.documents.map(doc => this.documentToDeposit(doc));
    } catch (error) {
      console.error('Error fetching deposits:', error);
      return [];
    }
  }

  async getDepositsForUser(userId: string): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.DEPOSITS,
        [Query.equal('userId', userId), Query.orderDesc('createdAt')]
      );
      return response.documents.map(doc => this.documentToDeposit(doc));
    } catch (error) {
      console.error('Error fetching deposits for user:', error);
      return [];
    }
  }

  async createDeposit(depositData: {
    userId: string;
    userPhone: string;
    amount: number;
    depositType: 'balance' | 'investment';
    transactionHash?: string;
    paymentProof?: string;
  }): Promise<any | null> {
    try {
      const response = await this.databases.createDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.DEPOSITS,
        ID.unique(),
        {
          ...depositData,
          status: 'pending',
          walletAddress: '0x52c460b9d0bff705767d7e45f0401f06ef72032917f0da7420cbe334c2ad6cf0',
          createdAt: new Date().toISOString(),
        }
      );
      return this.documentToDeposit(response);
    } catch (error) {
      console.error('Error creating deposit:', error);
      return null;
    }
  }

  async updateDeposit(depositId: string, updates: any): Promise<any | null> {
    try {
      const response = await this.databases.updateDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.DEPOSITS,
        depositId,
        updates
      );
      return this.documentToDeposit(response);
    } catch (error) {
      console.error('Error updating deposit:', error);
      return null;
    }
  }

  // ============= INVESTMENTS =============

  async getAllInvestments(): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.INVESTMENTS,
        [Query.limit(500), Query.orderDesc('createdAt')]
      );
      return response.documents.map(doc => this.documentToInvestment(doc));
    } catch (error) {
      console.error('Error fetching investments:', error);
      return [];
    }
  }

  async getInvestmentsForUser(userId: string): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.INVESTMENTS,
        [Query.equal('userId', userId), Query.orderDesc('createdAt')]
      );
      return response.documents.map(doc => this.documentToInvestment(doc));
    } catch (error) {
      console.error('Error fetching investments for user:', error);
      return [];
    }
  }

  async createInvestment(investmentData: {
    userId: string;
    storeType: string;
    amount: number;
  }): Promise<any | null> {
    try {
      const response = await this.databases.createDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.INVESTMENTS,
        ID.unique(),
        {
          ...investmentData,
          status: 'pending',
          createdAt: new Date().toISOString(),
        }
      );
      return this.documentToInvestment(response);
    } catch (error) {
      console.error('Error creating investment:', error);
      return null;
    }
  }

  async updateInvestment(investmentId: string, updates: any): Promise<any | null> {
    try {
      const response = await this.databases.updateDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.INVESTMENTS,
        investmentId,
        updates
      );
      return this.documentToInvestment(response);
    } catch (error) {
      console.error('Error updating investment:', error);
      return null;
    }
  }

  // ============= WITHDRAWALS =============

  async getAllWithdrawals(): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.WITHDRAWALS,
        [Query.limit(500), Query.orderDesc('createdAt')]
      );
      return response.documents.map(doc => this.documentToWithdrawal(doc));
    } catch (error) {
      console.error('Error fetching withdrawals:', error);
      return [];
    }
  }

  async getWithdrawalsForUser(userId: string): Promise<any[]> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.WITHDRAWALS,
        [Query.equal('userId', userId), Query.orderDesc('createdAt')]
      );
      return response.documents.map(doc => this.documentToWithdrawal(doc));
    } catch (error) {
      console.error('Error fetching withdrawals for user:', error);
      return [];
    }
  }

  async createWithdrawal(withdrawalData: {
    userId: string;
    userPhone: string;
    amount: number;
    aptosId?: string;
  }): Promise<any | null> {
    try {
      const response = await this.databases.createDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.WITHDRAWALS,
        ID.unique(),
        {
          ...withdrawalData,
          status: 'pending',
          createdAt: new Date().toISOString(),
        }
      );
      return this.documentToWithdrawal(response);
    } catch (error) {
      console.error('Error creating withdrawal:', error);
      return null;
    }
  }

  async updateWithdrawal(withdrawalId: string, updates: any): Promise<any | null> {
    try {
      const response = await this.databases.updateDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.WITHDRAWALS,
        withdrawalId,
        updates
      );
      return this.documentToWithdrawal(response);
    } catch (error) {
      console.error('Error updating withdrawal:', error);
      return null;
    }
  }

  // ============= SETTINGS =============

  async getSettings(): Promise<any | null> {
    try {
      const response = await this.databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.SETTINGS,
        [Query.limit(1)]
      );
      if (response.documents.length > 0) {
        return response.documents[0];
      }
      // Create default settings if not exists
      const defaultSettings = await this.databases.createDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.SETTINGS,
        'main_settings',
        {
          investmentsOpen: true,
          store1Open: true,
          store2Open: true,
          store3Open: true,
          store4Open: true,
          store5Open: true,
          store6Open: true,
          maintenanceMode: false,
          updatedAt: new Date().toISOString(),
        }
      );
      return defaultSettings;
    } catch (error) {
      console.error('Error fetching settings:', error);
      return null;
    }
  }

  async updateSettings(updates: any): Promise<any | null> {
    try {
      const response = await this.databases.updateDocument(
        APPWRITE_CONFIG.databaseId,
        COLLECTION_IDS.SETTINGS,
        'main_settings',
        {
          ...updates,
          updatedAt: new Date().toISOString(),
        }
      );
      return response;
    } catch (error) {
      console.error('Error updating settings:', error);
      return null;
    }
  }

  // ============= HELPER METHODS =============

  private documentToUser(doc: any) {
    return {
      id: doc.$id,
      phone: doc.phone,
      password: doc.password,
      role: doc.role || 'user',
      referralCode: doc.referralCode,
      referredBy: doc.referredBy,
      balance: doc.balance || 0,
      referrals: doc.referrals || [],
      referralEarnings: doc.referralEarnings || 0,
      storeType: doc.storeType,
      completedTasks: doc.completedTasks || [],
      isBlocked: doc.isBlocked || false,
      dailyEarnings: doc.dailyEarnings || 0,
      lastProfitDate: doc.lastProfitDate,
      createdAt: doc.createdAt || new Date().toISOString(),
    };
  }

  private documentToMessage(doc: any) {
    return {
      id: doc.$id,
      fromUserId: doc.fromUserId,
      toUserId: doc.toUserId,
      content: doc.content,
      type: doc.type || 'user',
      status: doc.status || 'unread',
      createdAt: doc.createdAt || new Date().toISOString(),
    };
  }

  private documentToDeposit(doc: any) {
    return {
      id: doc.$id,
      userId: doc.userId,
      userPhone: doc.userPhone,
      amount: doc.amount,
      depositType: doc.depositType || 'balance',
      status: doc.status || 'pending',
      transactionHash: doc.transactionHash,
      paymentProof: doc.paymentProof,
      walletAddress: doc.walletAddress,
      createdAt: doc.createdAt || new Date().toISOString(),
    };
  }

  private documentToInvestment(doc: any) {
    return {
      id: doc.$id,
      userId: doc.userId,
      storeType: doc.storeType,
      amount: doc.amount,
      status: doc.status || 'pending',
      createdAt: doc.createdAt || new Date().toISOString(),
    };
  }

  private documentToWithdrawal(doc: any) {
    return {
      id: doc.$id,
      userId: doc.userId,
      userPhone: doc.userPhone,
      amount: doc.amount,
      status: doc.status || 'pending',
      aptosId: doc.aptosId,
      createdAt: doc.createdAt || new Date().toISOString(),
    };
  }
}

export const appwriteService = new AppwriteService();
export default appwriteService;