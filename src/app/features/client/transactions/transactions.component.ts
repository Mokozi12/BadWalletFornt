// src/app/features/client/transactions/transactions.component.ts
import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, XofPipe],
  template: `
    <div class="history-container">
      <h2>Historique des Transactions</h2>

      <div class="filter-panel">
        <div>
          <label>Type :</label>
          <select [(ngModel)]="filterType">
            <option value="">Tous</option>
            <option value="TRANSFERT">Transfert</option>
            <option value="DEPOT">Dépôt</option>
            <option value="RETRAIT">Retrait</option>
            <option value="PAIEMENT">Paiement Facture</option>
          </select>
        </div>
        <div>
          <label>Date :</label>
          <input type="date" [(ngModel)]="filterDate" />
        </div>
      </div>

      <table class="transaction-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Description</th>
            <th>Montant</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let tx of filteredTransactions()">
            <td>{{ tx.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
            <td>
              <span class="badge" [ngClass]="tx.type.toLowerCase()">{{ tx.type }}</span>
            </td>
            <td>{{ tx.description || 'Aucune description' }}</td>
            <td [ngClass]="{'text-success': isIncome(tx.type), 'text-danger': !isIncome(tx.type)}">
              {{ isIncome(tx.type) ? '+' : '-' }} {{ tx.amount | xof }}
            </td>
          </tr>
          <tr *ngIf="filteredTransactions().length === 0">
            <td colspan="4">Aucune transaction ne correspond aux critères.</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .history-container { padding: 20px; }
    .filter-panel { display: flex; gap: 20px; margin-bottom: 20px; background: #f9f9f9; padding: 15px; border-radius: 8px; }
    .transaction-table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
    .text-success { color: green; font-weight: bold; }
    .text-danger { color: red; font-weight: bold; }
    .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
    .badge.depot { background: #e6f4ea; color: #137333; }
    .badge.transfert { background: #e8f0fe; color: #1a73e8; }
  `]
})
export class TransactionsComponent implements OnInit {
  private walletApi = inject(WalletApiService);
  readonly currentPhone = '+221770000003';

  // États (Signals)
  transactions = signal<any[]>([]);
  filterType = signal<string>('');
  filterDate = signal<string>('');

  // Logique de filtrage réactive combinée (Computed)
  filteredTransactions = computed(() => {
    let list = this.transactions();

    if (this.filterType()) {
      list = list.filter(tx => tx.type === this.filterType());
    }

    if (this.filterDate()) {
      list = list.filter(tx => tx.createdAt.startsWith(this.filterDate()));
    }

    return list;
  });

  ngOnInit() {
    this.walletApi.getTransactions(this.currentPhone).subscribe({
      next: (data) => this.transactions.set(data),
      error: (err) => console.error('Impossible de charger les transactions', err)
    });
  }

  isIncome(type: string): boolean {
    return type === 'DEPOT' || type === 'RECEPTION_TRANSFERT';
  }
}