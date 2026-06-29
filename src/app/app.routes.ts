// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard'; // <-- L'import vital est ici

export const routes: Routes = [
  { 
    path: 'dashboard', 
    canActivate: [roleGuard('CLIENT')],
    loadComponent: () => import('./features/client/dashboard/dashboard.component').then(m => m.DashboardComponent) 
  },
  { 
    path: 'transfer', 
    canActivate: [roleGuard('CLIENT')],
    loadComponent: () => import('./features/client/transfer/transfer.component').then(m => m.TransferComponent) 
  },
  { 
    path: 'bills', 
    canActivate: [roleGuard('CLIENT')],
    loadComponent: () => import('./features/client/bills/bills.component').then(m => m.BillsComponent) 
  },
  { 
    path: 'admin/wallets', 
    canActivate: [roleGuard('AGENT')],
    loadComponent: () => import('./features/agent/wallet-list/wallet-list.component').then(m => m.WalletListComponent) 
  },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' }
];