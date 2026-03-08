
export interface User {
  id: string;
  phone: string;
  name: string;
  password: string;
  withdrawPassword?: string;
  balance: number;
  todayEarnings: number;
  vipLevel: number;
  iban?: string;
  ibanName?: string;
  isBanned: boolean;
  isAdmin: boolean;
  lastTaskDate?: string;
  tasksCompleted: number;
  referredBy?: string; // ID do utilizador que convidou
}

export interface VIPPlan {
  level: number;
  cost: number;
  dailyProfit: number;
  taskCount: number;
}

export interface DepositRequest {
  id: string;
  userId: string;
  userPhone: string;
  amount: number;
  bank: string;
  status: 'pending' | 'approved' | 'rejected';
  proofUrl?: string;
  timestamp: number;
}

export interface WithdrawRequest {
  id: string;
  userId: string;
  userPhone: string;
  amount: number;
  iban: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;
}

export interface Ad {
  id: string;
  content: string;
  active: boolean;
}
