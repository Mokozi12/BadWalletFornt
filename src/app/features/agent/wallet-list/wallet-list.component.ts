// src/app/features/agent/wallet-list/wallet-list.component.ts
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { XofPipe } from '../../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-wallet-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, XofPipe],
  template: `
    <div class="admin-container">
      <h2>Espace Guichet - Gestion des Portefeuilles</h2>

      <div class="search-bar">
        <input 
          type="text" 
          [formControl]="searchControl" 
          placeholder="Rechercher par numéro (+221...)" 
        />
      </div>

      <div *ngIf="errorMessage()" class="error-toast">{{ errorMessage() }}</div>

      <table class="wallet-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Numéro</th>
            <th>Email</th>
            <th>Solde</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let wallet of wallets()">
            <td>{{ wallet.code }}</td>
            <td>{{ wallet.phoneNumber }}</td>
            <td>{{ wallet.email }}</td>
            <td>{{ wallet.balance | xof }}</td>
            <td>
              <button (click)="openDepositModal(wallet)">Dépôt</button>
              <button (click)="openWithdrawModal(wallet)">Retrait</button>
            </td>
          </tr>
          <tr *ngIf="wallets().length === 0">
            <td colspan="5">Aucun portefeuille trouvé.</td>
          </tr>
        </tbody>
      </table>

      <div class="pagination" *ngIf="!isSearching()">
        <button (click)="changePage(currentPage() - 1)" [disabled]="currentPage() === 0">Précédent</button>
        <span>Page {{ currentPage() + 1 }}</span>
        <button (click)="changePage(currentPage() + 1)">Suivant</button>
      </div>
    </div>
  `,
  styles: [`
    .admin-container { padding: 20px; }
    .wallet-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    .error-toast { color: red; background: #ffe6e6; padding: 10px; margin: 10px 0; }
  `]
})
export class WalletListComponent implements OnInit {
  private walletApi = inject(WalletApiService);

  // Gestion d'état avec les Signals
  wallets = signal<any[]>([]);
  currentPage = signal<number>(0);
  isSearching = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // Contrôle réactif pour la recherche
  searchControl = new FormControl('');

  ngOnInit() {
    this.loadWallets(); // Chargement initial

    // Implémentation du pattern RxJS pour la recherche
    this.searchControl.valueChanges.pipe(
      debounceTime(400), // Attend 400ms après la dernière frappe
      distinctUntilChanged(), // Ignore si la valeur est la même que la précédente
      switchMap(phone => {
        this.errorMessage.set(null);
        if (!phone || phone.trim() === '') {
          this.isSearching.set(false);
          this.loadWallets(this.currentPage()); // Recharge la liste paginée
          return of(null);
        }
        
        this.isSearching.set(true);
        // Appel API pour la recherche d'un client spécifique
        return this.walletApi.getWalletByPhone(phone).pipe(
          catchError(err => {
            this.errorMessage.set('Client introuvable.');
            this.wallets.set([]);
            return of(null);
          })
        );
      })
    ).subscribe(result => {
      if (result) {
        // L'API renvoie un seul objet, on le met dans un tableau pour le *ngFor
        this.wallets.set([result]); 
      }
    });
  }

  loadWallets(page: number = 0) {
    this.walletApi.getWallets(page, 10).subscribe({
      next: (res) => {
        // En supposant que le backend renvoie { content: [...], totalPages: X } (Format Spring Data)
        this.wallets.set(res.content || res); 
        this.currentPage.set(page);
      },
      error: (err) => this.errorMessage.set('Erreur de chargement des données.')
    });
  }

  changePage(newPage: number) {
    if (newPage >= 0) {
      this.loadWallets(newPage);
    }
  }

  // Fonctions factices pour déclencher les modals (à implémenter avec un composant Modal ou un Prompt)
  openDepositModal(wallet: any) {
    const amount = prompt(`Montant à déposer pour ${wallet.phoneNumber} (XOF) :`);
    if (amount && !isNaN(+amount) && +amount > 0) {
      this.walletApi.deposit(wallet.id, +amount).subscribe({
        next: () => {
          alert('Dépôt réussi');
          this.isSearching() ? this.searchControl.setValue(wallet.phoneNumber) : this.loadWallets(this.currentPage());
        },
        error: () => alert('Erreur lors du dépôt')
      });
    }
  }

  openWithdrawModal(wallet: any) {
    const amount = prompt(`Montant à retirer pour ${wallet.phoneNumber} (XOF) :`);
    if (amount && !isNaN(+amount) && +amount > 0) {
      this.walletApi.withdraw(wallet.phoneNumber, +amount).subscribe({
        next: () => {
          alert('Retrait réussi');
          this.isSearching() ? this.searchControl.setValue(wallet.phoneNumber) : this.loadWallets(this.currentPage());
        },
        error: (err) => alert(err.error?.message || 'Erreur lors du retrait (Fonds insuffisants ?)')
      });
    }
  }
}