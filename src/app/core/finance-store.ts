import { Injectable } from '@angular/core';

export interface StoredExpense {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  icon: string;
}

export interface StoredAccount {
  fullName: string;
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class FinanceStore {
  private readonly expenseKey = 'finsight_expenses';
  private readonly accountKey = 'finsight_accounts';
  private readonly sessionKey = 'finsight_session';

  private storage(): Storage | null {
    return typeof window === 'undefined' ? null : window.localStorage;
  }

  getExpenses(defaultExpenses: StoredExpense[]): StoredExpense[] {
    const value = this.storage()?.getItem(this.expenseKey);
    if (!value) return defaultExpenses;
    try {
      return JSON.parse(value) as StoredExpense[];
    } catch {
      return defaultExpenses;
    }
  }

  saveExpenses(expenses: StoredExpense[]): void {
    this.storage()?.setItem(this.expenseKey, JSON.stringify(expenses));
  }

  register(account: StoredAccount): { success: boolean; message: string } {
    const accounts = this.getAccounts();
    if (accounts.some((item) => item.email.toLowerCase() === account.email.toLowerCase())) {
      return { success: false, message: 'An account with this email already exists.' };
    }
    accounts.push(account);
    this.storage()?.setItem(this.accountKey, JSON.stringify(accounts));
    this.createSession(account.fullName, account.email);
    return { success: true, message: 'Account created successfully.' };
  }

  login(email: string, password: string): { success: boolean; message: string; name?: string } {
    const accounts = this.getAccounts();
    const account = accounts.find((item) => item.email.toLowerCase() === email.toLowerCase());

    if (account) {
      if (account.password !== password) {
        return { success: false, message: 'The password you entered is incorrect.' };
      }
      this.createSession(account.fullName, account.email);
      return { success: true, message: 'Login successful.', name: account.fullName };
    }

    if (accounts.length === 0) {
      this.createSession(email.split('@')[0], email);
      return { success: true, message: 'Login successful.', name: email.split('@')[0] };
    }

    return { success: false, message: 'No account found with this email.' };
  }

  createSession(name: string, email: string): void {
    this.storage()?.setItem(this.sessionKey, JSON.stringify({ name, email }));
  }

  getSession(): { name: string; email: string } | null {
    const value = this.storage()?.getItem(this.sessionKey);
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }

  logout(): void {
    this.storage()?.removeItem(this.sessionKey);
  }

  private getAccounts(): StoredAccount[] {
    const value = this.storage()?.getItem(this.accountKey);
    if (!value) return [];
    try {
      return JSON.parse(value) as StoredAccount[];
    } catch {
      return [];
    }
  }
}
