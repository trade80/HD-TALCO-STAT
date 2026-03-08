
import { User, DepositRequest, WithdrawRequest, Ad } from '../types';

const KEYS = {
  USERS: 'hd_talco_users',
  DEPOSITS: 'hd_talco_deposits',
  WITHDRAWS: 'hd_talco_withdraws',
  ADS: 'hd_talco_ads',
  CURRENT_USER: 'hd_talco_session'
};

export const getStoredUsers = (): User[] => {
  const data = localStorage.getItem(KEYS.USERS);
  return data ? JSON.parse(data) : [];
};

export const saveUsers = (users: User[]) => {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
};

export const getStoredDeposits = (): DepositRequest[] => {
  const data = localStorage.getItem(KEYS.DEPOSITS);
  return data ? JSON.parse(data) : [];
};

export const saveDeposits = (deposits: DepositRequest[]) => {
  localStorage.setItem(KEYS.DEPOSITS, JSON.stringify(deposits));
};

export const getStoredWithdraws = (): WithdrawRequest[] => {
  const data = localStorage.getItem(KEYS.WITHDRAWS);
  return data ? JSON.parse(data) : [];
};

export const saveWithdraws = (withdraws: WithdrawRequest[]) => {
  localStorage.setItem(KEYS.WITHDRAWS, JSON.stringify(withdraws));
};

export const getStoredAds = (): Ad[] => {
  const data = localStorage.getItem(KEYS.ADS);
  return data ? JSON.parse(data) : [{ id: '1', content: 'Bem-vindo ao HD TALCO-STAT! Comece a ganhar hoje.', active: true }];
};

export const saveAds = (ads: Ad[]) => {
  localStorage.setItem(KEYS.ADS, JSON.stringify(ads));
};

export const getCurrentSession = (): User | null => {
  const data = localStorage.getItem(KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

export const setCurrentSession = (user: User | null) => {
  if (user) {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    const users = getStoredUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      users[idx] = user;
      saveUsers(users);
    }
  } else {
    localStorage.removeItem(KEYS.CURRENT_USER);
  }
};
