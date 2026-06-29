// src/app/features/client/dashboard/dashboard.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BalanceStore } from '../../../core/state/balance.store';
import { XofPipe } from '../../../shared/pipes/xof.pipe';
import { PhoneFormatPipe } from '../../../shared/pipes/phone-format.pipe';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, XofPipe, PhoneFormatPipe, RouterLink],
  template: `
    <div class="dashboard-grid">
      <div class="card balance-card">
        <p class="card-label">Solde Actuel (En temps réel)</p>
        <h2>{{ balanceStore.balance() | xof }}</h2>
        <p class="user-phone">Compte : {{ currentPhone | phoneFormat }}</p>
        <button (click)="refresh()">🔄 Actualiser</button>
      </div>

      <div class="card stats-card">
        <h3>Aperçu du Mois</h3>
        <div class="chart-container">
          <div class="bar-group">
            <span>Revenus</span>
            <div class="bar income" style="height: 75%;"></div>
            <span class="amount">75 000 XOF</span>
          </div>
          <div class="bar-group">
            <span>Dépenses</span>
            <div class="bar expense" style="height: 40%;"></div>
            <span class="amount font-danger">40 000 XOF</span>
          </div>
        </div>
      </div>

      <div class="card actions-card">
        <h3>Actions Rapides</h3>
        <div class="btn-group">
          <button routerLink="/transfer">💸 Envoyer de l'argent</button>
          <button routerLink="/bills">🧾 Payer une facture</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; padding: 20px; }
    .card { background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
    .balance-card { background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: white; }
    .chart-container { display: flex; justify-content: space-around; align-items: flex-end; height: 150px; margin-top: 15px; }
    .bar-group { display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
    .bar { width: 40px; border-radius: 4px 4px 0 0; min-height: 10px; }
    .bar.income { background-color: #2ec4b6; }
    .bar.expense { background-color: #e71d36; }
    .btn-group { display: flex; gap: 10px; margin-top: 15px; }
  `]
})
export class DashboardComponent implements OnInit {
  public balanceStore = inject(BalanceStore);
  readonly currentPhone = '+221770000003';

  ngOnInit() {
    this.refresh();
  }

  refresh() {
    this.balanceStore.refreshBalance(this.currentPhone);
  }
}