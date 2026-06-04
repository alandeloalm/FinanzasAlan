import { Component, inject, signal, computed, OnInit, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FinanceService, CATEGORIES } from '../../core/finance.service';
import { MonthSelectorComponent } from '../../../shared/month-selector';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, MonthSelectorComponent],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class CategoriesComponent implements OnInit {
  finance = inject(FinanceService);
  categories = CATEGORIES;

  form = signal({ description: '', amount: 0, category: CATEGORIES[0], date: '' });
  selectedCategory = signal<string | null>(null);

  filteredTransactions = computed(() => {
    const cat = this.selectedCategory();
    const txs = this.finance.transactions();
    return cat ? txs.filter(t => t.category === cat) : txs;
  });

  categorySummary = computed(() => {
    const spent = this.finance.spentByCategory();
    return CATEGORIES
      .map(cat => ({
        name: cat,
        spent: spent[cat] ?? 0,
        count: this.finance.transactions().filter(t => t.category === cat).length,
      }))
      .filter(c => c.spent > 0)
      .sort((a, b) => b.spent - a.spent);
  });

  constructor() {
    effect(() => {
      // Se ejecuta cada vez que selectedMonth cambia
      const month = this.finance.selectedMonth();
      this.finance.changeMonth(month);
    });
  }

  async ngOnInit() {
    await this.finance.loadAll();
  }

  async submit() {
    const f = this.form();
    if (!f.description || f.amount <= 0) return;
    await this.finance.addTransaction({
      description: f.description,
      amount: f.amount,
      category: f.category,
      date: f.date || new Date().toISOString().split('T')[0],
    });
    this.form.set({ description: '', amount: 0, category: CATEGORIES[0], date: '' });
  }

  async delete(id: string) {
    await this.finance.deleteTransaction(id);
  }

  setFilter(cat: string | null) {
    this.selectedCategory.set(cat);
  }

  updateForm(field: string, value: unknown) {
    this.form.update(f => ({ ...f, [field]: value }));
  }

  fmt(n: number) {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);
  }
}