// src/app/features/client/bills/bills.component.ts
import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BillingApiService } from '../../../core/services/billing-api.service';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { BalanceStore } from '../../../core/state/balance.store';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-bills',
  standalone: true,
  imports: [CommonModule, FormsModule, XofPipe],
  template: `
    <div class="bills-container">
      <h2>Paiement de Factures</h2>

      <div class="filters">
        <label>Fournisseur : </label>
        <select [ngModel]="selectedProvider()" (ngModelChange)="onProviderChange($event)">
          <option value="">Tous</option>
          <option value="WOYAFAL">Woyafal</option>
          <option value="ISM">ISM (Scolarité)</option>
          <option value="SENELEC">Senelec</option>
        </select>
      </div>

      <div class="bills-list">
        <div class="bill-card" *ngFor="let bill of bills()">
          <input 
            type="checkbox" 
            [checked]="isSelected(bill.reference)"
            (change)="toggleSelection(bill)" 
          />
          <div class="bill-details">
            <strong>{{ bill.provider }} - {{ bill.reference }}</strong>
            <p>Date d'échéance : {{ bill.dueDate | date:'shortDate' }}</p>
          </div>
          <div class="bill-amount">{{ bill.amount | xof }}</div>
        </div>
        
        <div *ngIf="bills().length === 0">
          <p>Aucune facture impayée pour ce mois.</p>
        </div>
      </div>

      <div class="summary-card" *ngIf="selectedBills().length > 0">
        <h3>Total à payer : {{ totalAmount() | xof }}</h3>
        <button (click)="paySelectedBills()" [disabled]="isProcessing()">
          {{ isProcessing() ? 'Paiement en cours...' : 'Payer la sélection' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .bills-container { max-width: 600px; margin: auto; }
    .bill-card { display: flex; align-items: center; justify-content: space-between; padding: 15px; border: 1px solid #eee; margin-bottom: 10px; border-radius: 8px; }
    .summary-card { margin-top: 20px; padding: 20px; background-color: #f8f9fa; text-align: right; border-radius: 8px; }
    button { padding: 10px 20px; background-color: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; }
    button:disabled { background-color: #ccc; }
  `]
})
export class BillsComponent implements OnInit {
  private billingApi = inject(BillingApiService);
  private walletApi = inject(WalletApiService);
  private balanceStore = inject(BalanceStore);

  // Données de l'utilisateur connecté (statique pour l'exemple)
  readonly currentWalletCode = 'WLT-0000003';
  readonly currentPhone = '+221770000003';

  // Gestion d'état
  bills = signal<any[]>([]);
  selectedProvider = signal<string>('');
  selectedBills = signal<any[]>([]);
  isProcessing = signal<boolean>(false);

  // Signal calculé dynamique pour le total (Design Pattern: Observer/Computed)
  totalAmount = computed(() => {
    return this.selectedBills().reduce((acc, curr) => acc + curr.amount, 0);
  });

  ngOnInit() {
    this.loadBills();
  }

  onProviderChange(provider: string) {
    this.selectedProvider.set(provider);
    this.selectedBills.set([]); // Réinitialiser la sélection au changement de filtre
    this.loadBills();
  }

  loadBills() {
    this.billingApi.getCurrentBills(this.currentWalletCode, this.selectedProvider()).subscribe({
      next: (data) => this.bills.set(data),
      error: (err) => console.error('Erreur chargement factures', err)
    });
  }

  // Logique de sélection multiple
  toggleSelection(bill: any) {
    const currentSelected = this.selectedBills();
    const index = currentSelected.findIndex(b => b.reference === bill.reference);
    
    if (index > -1) {
      // Retirer si déjà sélectionné
      this.selectedBills.set(currentSelected.filter(b => b.reference !== bill.reference));
    } else {
      // Ajouter à la sélection
      this.selectedBills.set([...currentSelected, bill]);
    }
  }

  isSelected(reference: string): boolean {
    return this.selectedBills().some(b => b.reference === reference);
  }

  paySelectedBills() {
    if (this.selectedBills().length === 0) return;
    
    // On suppose ici que toutes les factures sélectionnées ont le même fournisseur (requis par l'API)
    // Dans une appli réelle, il faudrait grouper par fournisseur
    const provider = this.selectedBills()[0].provider; 
    const references = this.selectedBills().map(b => b.reference);

    this.isProcessing.set(true);

    this.walletApi.payMultipleBills(this.currentPhone, provider, references).subscribe({
      next: () => {
        alert('Factures payées avec succès !');
        this.selectedBills.set([]);
        this.loadBills(); // Recharger la liste
        this.balanceStore.refreshBalance(this.currentPhone); // Mettre à jour le solde global
        this.isProcessing.set(false);
      },
      error: (err) => {
        alert('Erreur lors du paiement (solde insuffisant ?)');
        this.isProcessing.set(false);
      }
    });
  }
}