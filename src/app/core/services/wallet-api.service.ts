// src/app/core/services/wallet-api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TransferDto {
  senderPhone: string;
  receiverPhone: string;
  amount: number;
}

@Injectable({ providedIn: 'root' })
export class WalletApiService {
  private readonly BASE_URL = 'http://localhost:8080/api/wallets';

  constructor(private http: HttpClient) {}

  /**
   * ESPACE AGENT
   */
  
  // Méthode ajoutée pour corriger l'erreur de compilation
  createWallet(payload: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}`, payload);
  }

  getWallets(page: number = 0, size: number = 10): Observable<any> {
    return this.http.get(`${this.BASE_URL}?page=${page}&size=${size}`);
  }

  getWalletByPhone(phone: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/${phone}`);
  }

  deposit(walletId: number, amount: number, paymentMethod: string = 'CREDIT_CARD'): Observable<any> {
    return this.http.post(`${this.BASE_URL}/${walletId}/deposit`, { amount, paymentMethod });
  }

  withdraw(phoneNumber: string, amount: number): Observable<any> {
    return this.http.post(`${this.BASE_URL}/withdraw`, { phoneNumber, amount });
  }

  /**
   * ESPACE CLIENT
   */

  getBalance(phone: string): Observable<number> {
    return this.http.get<number>(`${this.BASE_URL}/${phone}/balance`);
  }

  transfer(payload: TransferDto): Observable<any> {
    return this.http.post(`${this.BASE_URL}/transfer`, payload);
  }

  payMultipleBills(phoneNumber: string, serviceName: string, references: string[]): Observable<any> {
    const payload = {
      phoneNumber,
      serviceName,
      factureReferences: references
    };
    return this.http.post(`${this.BASE_URL}/pay-factures`, payload);
  }

  getTransactions(phone: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.BASE_URL}/${phone}/transactions`);
  }
}