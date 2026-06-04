import { Component, inject, computed, OnInit, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FinanceService, CATEGORIES } from '../../core/finance.service';
import { MonthSelectorComponent } from '../../../shared/month-selector';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule, MonthSelectorComponent],
  templateUrl: './budget.html',
  styleUrl: './budget.css',
})
export class BudgetComponent implements OnInit {
  finance = inject(FinanceService);
  categories = CATEGORIES;

  limitInputs: Record<string, number> = Object.fromEntries(
    CATEGORIES.map(c => [c, 0])
  );

  rows = computed(() => {
    const spent = this.finance.spentByCategory();
    return CATEGORIES.map(cat => {
      const limit = this.finance.getBudget(cat);
      const s = spent[cat] ?? 0;
      const pct = limit > 0 ? Math.min((s / limit) * 100, 100) : 0;
      const remaining = limit - s;
      const status =
        limit === 0 ? 'sin-limite' :
        pct >= 100 ? 'danger' :
        pct >= 75 ? 'warning' : 'ok';
      return { cat, limit, spent: s, pct, remaining, status };
    }).filter(r => r.limit > 0 || r.spent > 0);
  });

  globalPct = computed(() => {
    const limit = this.finance.totalLimit();
    const spent = this.finance.totalSpent();
    return limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  });

  constructor() {
    effect(() => {
      const month = this.finance.selectedMonth();
      this.finance.changeMonth(month);
    });
  }

  async ngOnInit() {
    await this.finance.loadAll();
    CATEGORIES.forEach(cat => {
      this.limitInputs[cat] = this.finance.getBudget(cat);
    });
  }

  async saveLimit(cat: string) {
    await this.finance.setBudget(cat, this.limitInputs[cat] ?? 0);
  }

  fmt(n: number) {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);
  }

  round(n: number) {
    return Math.round(n);
  }
}