// src/app/core/services/billing-api.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BillingApiService {
  private http = inject(HttpClient);
  // Appel au proxy de l'API BadWallet qui redirige vers le Payment Service
  private readonly BASE_URL = 'http://localhost:8080/api/external/factures';

  getCurrentBills(walletCode: string, provider?: string): Observable<any[]> {
    let params = new HttpParams();
    if (provider) {
      params = params.set('unite', provider);
    }
    return this.http.get<any[]>(`${this.BASE_URL}/${walletCode}/current`, { params });
  }
}