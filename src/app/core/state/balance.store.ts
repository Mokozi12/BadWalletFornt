// src/app/core/state/balance.store.ts
import { Injectable, signal } from '@angular/core';
import { WalletApiService } from '../services/wallet-api.service';

@Injectable({ providedIn: 'root' }) // Singleton Pattern
export class BalanceStore {
  // Le Signal contient le solde réactif
  readonly balance = signal<number>(0);

  constructor(private walletApi: WalletApiService) {}

  // Mise à jour du solde sans rechargement
  refreshBalance(phone: string) {
    this.walletApi.getBalance(phone).subscribe({
      next: (val) => this.balance.set(val),
      error: (err) => console.error('Erreur lors de la récupération du solde', err)
    });
  }
}