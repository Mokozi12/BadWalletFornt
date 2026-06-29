// src/app/features/agent/create-wallet/create-wallet.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { WalletApiService } from '../../../core/services/wallet-api.service';

@Component({
  selector: 'app-create-wallet',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="create-wallet-container">
      <h3>Inscrire un Nouveau Client / Créer un Wallet</h3>
      
      <form [formGroup]="walletForm" (ngSubmit)="onCreate()">
        <div class="form-group">
          <label>Numéro de Téléphone</label>
          <input formControlName="phoneNumber" type="text" placeholder="+221779998877" />
          <div *ngIf="walletForm.get('phoneNumber')?.touched && walletForm.get('phoneNumber')?.invalid" class="error-msg">
            Le format doit être +221 suivi de 9 chiffres.
          </div>
        </div>

        <div class="form-group">
          <label>Adresse Email</label>
          <input formControlName="email" type="email" placeholder="client@gmail.com" />
        </div>

        <div class="form-group">
          <label>Dépôt Initial (XOF)</label>
          <input formControlName="initialBalance" type="number" />
        </div>

        <div class="form-group">
          <label>Code Unique Portefeuille</label>
          <input formControlName="code" type="text" placeholder="WLT-TEST001" />
        </div>

        <button type="submit" [disabled]="walletForm.invalid">Créer le portefeuille</button>
      </form>
    </div>
  `,
  styles: [`
    .create-wallet-container { background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); max-width: 500px; }
    .form-group { margin-bottom: 15px; display: flex; flex-direction: column; }
    .error-msg { color: red; font-size: 12px; margin-top: 5px; }
    button { background: #28a745; color: white; border: none; padding: 10px; cursor: pointer; border-radius: 4px; }
    button:disabled { background: #6c757d; }
  `]
})
export class CreateWalletComponent {
  private fb = inject(FormBuilder);
  private walletApi = inject(WalletApiService);

  walletForm: FormGroup = this.fb.group({
    phoneNumber: ['', [Validators.required, Validators.pattern(/^\+221(77|78|76|70|75)\d{7}$/)]],
    email: ['', [Validators.required, Validators.email]],
    initialBalance: [25000, [Validators.required, Validators.min(0)]],
    code: ['', [Validators.required]],
    currency: ['XOF'] // Valeur par défaut requise par l'API
  });

  onCreate() {
    if (this.walletForm.valid) {
      this.walletApi.createWallet(this.walletForm.value).subscribe({
        next: () => {
          alert('Portefeuille créé avec succès !');
          this.walletForm.reset({ initialBalance: 25000, currency: 'XOF' });
        }
      });
    }
  }
}