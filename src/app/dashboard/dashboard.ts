import { Component, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { FinanceStore, StoredExpense } from '../core/finance-store';

interface CategorySpend {
  name: string;
  current: number;
  predicted: number;
  color: string;
}

interface Alert {
  merchant: string;
  amount: number;
  usual: string;
  multiplier: number;
}

interface Subscription {
  name: string;
  amount: number;
  unused: boolean;
}

interface FamilyMember {
  name: string;
  spent: number;
  avatar: string;
}

interface Scenario {
  label: string;
  impact: string;
  type: 'positive' | 'negative' | 'neutral';
}

interface RecentExpense {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  icon: string;
}

interface ProjectionYear {
  label: string;
  savings: number;
  amount: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule, DecimalPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  activeSection = signal('overview');
  voiceListening = signal(false);
  voiceText = signal('');
  simulatorAmount = signal(80000);
  simulatorResult = signal('Savings goal delayed by 5 months');
  expenseModal = signal(false);
  expenseTitle = '';
  expenseAmount: number | null = null;
  expenseCategory = 'Food';
  searchTerm = '';
  toast = signal('');
  receiptName = signal('');

  readonly healthScore = 82;
  readonly healthTier = 'Gold';
  totalSpent = 42850;
  readonly monthlyBudget = 50000;
  readonly savingsRate = 24;
  readonly salary = 50000;
  userName = 'Dipti Mhabadi';

  readonly predictions: CategorySpend[] = [
    { name: 'Food', current: 12500, predicted: 13200, color: '#6366f1' },
    { name: 'Travel', current: 4000, predicted: 4500, color: '#8b5cf6' },
    { name: 'Shopping', current: 8200, predicted: 7800, color: '#ec4899' },
    { name: 'Bills', current: 9800, predicted: 9800, color: '#14b8a6' },
    { name: 'Entertainment', current: 3350, predicted: 4100, color: '#f59e0b' },
  ];

  readonly alerts: Alert[] = [
    { merchant: 'Swiggy', amount: 2000, usual: '₹300–₹500', multiplier: 4 },
    { merchant: 'Amazon', amount: 8500, usual: '₹1,000–₹2,000', multiplier: 4.2 },
  ];

  subscriptions: Subscription[] = [
    { name: 'Netflix', amount: 649, unused: false },
    { name: 'Spotify', amount: 119, unused: false },
    { name: 'Prime Video', amount: 1499, unused: true },
    { name: 'Gym Membership', amount: 2000, unused: true },
  ];

  readonly family: FamilyMember[] = [
    { name: 'Father', spent: 15000, avatar: 'F' },
    { name: 'Mother', spent: 8000, avatar: 'M' },
    { name: 'You', spent: 12000, avatar: 'Y' },
    { name: 'Sister', spent: 7850, avatar: 'S' },
  ];

  readonly scenarios: Scenario[] = [
    { label: 'Salary +10%', impact: '+₹60,000 savings/year', type: 'positive' },
    { label: 'Rent +20%', impact: '−₹24,000 savings/year', type: 'negative' },
    { label: 'New Car Loan', impact: 'Goal delayed 14 months', type: 'negative' },
    { label: 'Freelance Income +₹15k', impact: 'Goal reached 8 months early', type: 'positive' },
  ];

  readonly projectionYears: ProjectionYear[] = [
    { label: '2026', savings: 45, amount: 144 },
    { label: '2027', savings: 62, amount: 288 },
    { label: '2028', savings: 78, amount: 432 },
    { label: '2029', savings: 88, amount: 576 },
    { label: '2030', savings: 100, amount: 720 },
  ];

  readonly chartMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  readonly chartValues = [38, 42, 39, 45, 41, 43];

  readonly navItems = [
    { id: 'overview', label: 'Overview', icon: '◉' },
    { id: 'predictions', label: 'AI Predictions', icon: '◎' },
    { id: 'coach', label: 'Budget Coach', icon: '✦' },
    { id: 'tools', label: 'Smart Tools', icon: '⚡' },
    { id: 'family', label: 'Family', icon: '👥' },
    { id: 'simulator', label: 'Digital Twin', icon: '◇' },
  ];

  private readonly sectionMeta: Record<string, { title: string; subtitle: string }> = {
    overview: { title: 'Dashboard', subtitle: "Welcome back — here's your financial overview" },
    predictions: { title: 'AI Predictions', subtitle: 'Next month expense forecast based on your spending history' },
    coach: { title: 'Budget Coach', subtitle: 'Personalized AI advice to help you save more' },
    tools: { title: 'Smart Tools', subtitle: 'Voice entry, receipt scanner & subscription tracker' },
    family: { title: 'Family Expenses', subtitle: 'Track and analyze spending across family members' },
    simulator: { title: 'Digital Twin', subtitle: 'Simulate future finances with what-if scenarios' },
  };

  sectionTitle = computed(() => this.sectionMeta[this.activeSection()]?.title ?? 'Dashboard');
  sectionSubtitle = computed(() => this.sectionMeta[this.activeSection()]?.subtitle ?? '');

  constructor(private router: Router, private financeStore: FinanceStore) {
    const session = this.financeStore.getSession();
    if (session?.name) this.userName = session.name;

    this.recentExpensesMutable = this.financeStore.getExpenses(this.recentExpensesMutable);
    const defaultTotal = this.defaultRecentExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const storedTotal = this.recentExpensesMutable.reduce((sum, expense) => sum + expense.amount, 0);
    this.totalSpent = 42850 + Math.max(0, storedTotal - defaultTotal);
  }

  logout(): void {
    this.financeStore.logout();
    this.router.navigate(['/login']);
  }

  setSection(id: string): void {
    this.activeSection.set(id);
  }

  isSection(...ids: string[]): boolean {
    return ids.includes(this.activeSection());
  }

  toggleVoice(): void {
    if (this.voiceListening()) {
      this.voiceListening.set(false);
      return;
    }
    this.voiceListening.set(true);
    this.voiceText.set('Listening...');
    setTimeout(() => {
      this.voiceText.set('Spent ₹250 on pizza today');
      this.voiceListening.set(false);
    }, 2000);
  }

  runSimulator(): void {
    const monthlySavings = (this.salary * this.savingsRate) / 100;
    const months = Math.ceil(this.simulatorAmount() / monthlySavings);
    this.simulatorResult.set(`Savings goal delayed by ${months} months`);
  }

  budgetRemaining(): number {
    return this.monthlyBudget - this.totalSpent;
  }

  totalPredicted(): number {
    return this.predictions.reduce((sum, c) => sum + c.predicted, 0);
  }

  predictedTotal(): number {
    return this.totalPredicted();
  }

  subscriptionTotal(): number {
    return this.subscriptions.reduce((sum, sub) => sum + sub.amount, 0);
  }

  maxFamilySpend(): number {
    return Math.max(...this.family.map((m) => m.spent));
  }

  totalFamilySpend(): number {
    return this.family.reduce((sum, m) => sum + m.spent, 0);
  }

  readonly defaultRecentExpenses: StoredExpense[] = [
    { id: 1, title: 'Swiggy Order', category: 'Food', amount: 2000, date: 'Today', icon: '🍕' },
    { id: 2, title: 'Uber Ride', category: 'Travel', amount: 450, date: 'Today', icon: '🚗' },
    { id: 3, title: 'Amazon Purchase', category: 'Shopping', amount: 8500, date: 'Yesterday', icon: '📦' },
    { id: 4, title: 'Electricity Bill', category: 'Bills', amount: 2100, date: 'Jun 14', icon: '⚡' },
    { id: 5, title: 'Netflix', category: 'Entertainment', amount: 649, date: 'Jun 1', icon: '🎬' },
  ];

  recentExpensesMutable: StoredExpense[] = [...this.defaultRecentExpenses];

  openExpenseModal(): void {
    if (this.voiceText()) {
      this.expenseTitle = 'Pizza';
      this.expenseAmount = 250;
      this.expenseCategory = 'Food';
    }
    this.expenseModal.set(true);
  }

  closeExpenseModal(): void {
    this.expenseModal.set(false);
  }

  saveExpense(): void {
    if (!this.expenseTitle.trim() || !this.expenseAmount || this.expenseAmount <= 0) {
      this.showToast('Enter an expense name and valid amount');
      return;
    }

    const icons: Record<string, string> = {
      Food: '🍕', Travel: '🚗', Shopping: '📦', Bills: '⚡', Entertainment: '🎬'
    };

    this.recentExpensesMutable.unshift({
      id: Date.now(),
      title: this.expenseTitle,
      category: this.expenseCategory,
      amount: this.expenseAmount,
      date: 'Just now',
      icon: icons[this.expenseCategory] ?? '💳'
    });

    this.financeStore.saveExpenses(this.recentExpensesMutable);
    const defaultTotal = this.defaultRecentExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const storedTotal = this.recentExpensesMutable.reduce((sum, expense) => sum + expense.amount, 0);
    this.totalSpent = 42850 + Math.max(0, storedTotal - defaultTotal);

    this.expenseModal.set(false);
    this.expenseTitle = '';
    this.expenseAmount = null;
    this.expenseCategory = 'Food';
    this.showToast('Expense added successfully');
  }

  showToast(message: string): void {
    this.toast.set(message);
    setTimeout(() => this.toast.set(''), 2600);
  }

  get filteredExpenses(): RecentExpense[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.recentExpensesMutable;
    return this.recentExpensesMutable.filter((expense) =>
      `${expense.title} ${expense.category}`.toLowerCase().includes(term)
    );
  }

  cancelSubscription(name: string): void {
    const subscription = this.subscriptions.find((item) => item.name === name);
    if (!subscription) return;
    this.subscriptions = this.subscriptions.filter((item) => item.name !== name);
    this.showToast(`${name} removed from subscriptions`);
  }

  handleReceipt(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.receiptName.set(file.name);
    this.showToast('Receipt uploaded successfully');
  }
}
