import { Routes } from '@angular/router';
import { CategoriesComponent } from './pages/categories/categories';
import { BudgetComponent } from './pages/budget/budget';

export const routes: Routes = [
  { path: '', redirectTo: 'categories', pathMatch: 'full' },
  { path: 'categories', component: CategoriesComponent },
  { path: 'budget', component: BudgetComponent },
];