import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environments';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  month_year?: string;
}

export interface CategoryBudget {
  category: string;
  limit: number;
}

export const CATEGORIES: string[] = [
  'Alimentación / Comida calle',
  'Transporte',
  'Supermercado / HEB',
  'Renta',
  'Gasolina',
  'Servicios',
  'Belleza',
  'Vicios',
  'Otros',
];

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class FinanceService {
  private http = inject(HttpClient);

  private _transactions = signal<Transaction[]>([]);
  private _budgets = signal<CategoryBudget[]>([]);
  private _availableMonths = signal<string[]>([]);

  selectedMonth = signal<string>(this.currentMonth());

  transactions = this._transactions.asReadonly();
  budgets = this._budgets.asReadonly();
  availableMonths = this._availableMonths.asReadonly();

  spentByCategory = computed((): Record<string, number> => {
    const map: Record<string, number> = {};
    for (const t of this._transactions()) {
      map[t.category] = (map[t.category] ?? 0) + Number(t.amount);
    }
    return map;
  });

  totalSpent = computed((): number =>
    this._transactions().reduce((s, t) => s + Number(t.amount), 0)
  );

  totalLimit = computed((): number =>
    this._budgets().reduce((s, b) => s + Number(b.limit), 0)
  );

  currentMonth(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  formatMonth(my: string): string {
    const [year, month] = my.split('-');
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
    ];
    return `${months[parseInt(month) - 1]} ${year}`;
  }

  async loadAll(): Promise<void> {
    const month = this.selectedMonth();
    const [transactions, budgets, months] = await Promise.all([
      firstValueFrom(this.http.get<Transaction[]>(`${API}/transactions?month=${month}`)),
      firstValueFrom(this.http.get<CategoryBudget[]>(`${API}/budgets`)),
      firstValueFrom(this.http.get<string[]>(`${API}/transactions/months`)),
    ]);
    this._transactions.set(transactions ?? []);
    this._budgets.set(budgets ?? []);
    this._availableMonths.set(months ?? []);
  }

  async changeMonth(month: string): Promise<void> {
    this.selectedMonth.set(month);
    const transactions = await firstValueFrom(
      this.http.get<Transaction[]>(`${API}/transactions?month=${month}`)
    );
    this._transactions.set(transactions ?? []);
  }

  async addTransaction(tx: Omit<Transaction, 'id'>): Promise<void> {
    const created = await firstValueFrom(
      this.http.post<Transaction>(`${API}/transactions`, {
        ...tx,
        month_year: this.selectedMonth(),
      })
    );
    this._transactions.update(list => [created, ...list]);

    const month = this.selectedMonth();
    if (!this._availableMonths().includes(month)) {
      this._availableMonths.update(m => [month, ...m]);
    }
  }

  async deleteTransaction(id: string): Promise<void> {
    await firstValueFrom(this.http.delete(`${API}/transactions/${id}`));
    this._transactions.update(list => list.filter(t => t.id !== id));
  }

  async setBudget(category: string, limit: number): Promise<void> {
    await firstValueFrom(
      this.http.post(`${API}/budgets`, { category, limit })
    );
    this._budgets.update(list => {
      const filtered = list.filter(b => b.category !== category);
      return limit > 0 ? [...filtered, { category, limit }] : filtered;
    });
  }

  getBudget(category: string): number {
    return this._budgets().find(b => b.category === category)?.limit ?? 0;
  }
}