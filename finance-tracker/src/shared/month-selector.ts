import { Component, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceService } from '../app/core/finance.service';

@Component({
  selector: 'app-month-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relative mb-6">

      <!-- Trigger -->
      <button
        (click)="toggle()"
        class="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white hover:bg-white/10 transition-all">
        <span>📅</span>
        <span class="font-medium text-sm">{{ finance.formatMonth(finance.selectedMonth()) }}</span>
        <span class="text-white/40 text-xs ml-1">▼</span>
      </button>

      <!-- Dropdown -->
      @if (open) {
        <div class="absolute top-12 left-0 z-50 bg-slate-800 border border-white/10 rounded-2xl p-4 w-64 shadow-2xl">

          <!-- Selector año -->
          <p class="text-white/40 text-xs uppercase tracking-wider mb-2">Año</p>
          <div class="flex gap-2 mb-4">
            @for (y of years; track y) {
              <button
                (click)="selectedYear = y"
                [class]="selectedYear === y
                  ? 'flex-1 bg-indigo-500 text-white text-sm font-bold py-1.5 rounded-lg transition-all'
                  : 'flex-1 bg-white/5 text-white/60 text-sm py-1.5 rounded-lg hover:bg-white/10 transition-all'">
                {{ y }}
              </button>
            }
          </div>

          <!-- Selector mes -->
          <p class="text-white/40 text-xs uppercase tracking-wider mb-2">Mes</p>
          <div class="grid grid-cols-3 gap-1.5">
            @for (m of months; track m.num) {
              <button
                (click)="selectMonth(m.num)"
                [class]="isActive(m.num)
                  ? 'bg-indigo-500 text-white text-xs font-bold py-2 rounded-lg transition-all'
                  : 'bg-white/5 text-white/60 text-xs py-2 rounded-lg hover:bg-white/10 transition-all'">
                {{ m.label }}
              </button>
            }
          </div>

        </div>
      }

    </div>
  `,
})
export class MonthSelectorComponent {
  finance = inject(FinanceService);
  open = false;

  selectedYear = new Date().getFullYear();

  years = Array.from({ length: 4 }, (_, i) => new Date().getFullYear() - 1 + i);

  months = [
    { num: 1,  label: 'Ene' },
    { num: 2,  label: 'Feb' },
    { num: 3,  label: 'Mar' },
    { num: 4,  label: 'Abr' },
    { num: 5,  label: 'May' },
    { num: 6,  label: 'Jun' },
    { num: 7,  label: 'Jul' },
    { num: 8,  label: 'Ago' },
    { num: 9,  label: 'Sep' },
    { num: 10, label: 'Oct' },
    { num: 11, label: 'Nov' },
    { num: 12, label: 'Dic' },
  ];

  toggle() {
    this.open = !this.open;
    // Sincroniza el año con el mes activo al abrir
    if (this.open) {
      this.selectedYear = parseInt(this.finance.selectedMonth().split('-')[0]);
    }
  }

  isActive(monthNum: number): boolean {
    const current = this.finance.selectedMonth();
    const [y, m] = current.split('-');
    return parseInt(y) === this.selectedYear && parseInt(m) === monthNum;
  }

  async selectMonth(monthNum: number) {
    const month = `${this.selectedYear}-${String(monthNum).padStart(2, '0')}`;
    await this.finance.changeMonth(month);
    this.open = false;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('app-month-selector')) {
      this.open = false;
    }
  }
}