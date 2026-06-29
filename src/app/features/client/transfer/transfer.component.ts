// src/app/features/client/transfer/transfer.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { WalletApiService } from '../../../core/services/wallet-api.service';
import { BalanceStore } from '../../../core/state/balance.store';

// Validateur personnalisé
export function differentPhoneValidator(currentPhone: string) {
  return (control: AbstractControl): ValidationErrors | null => {
    const destination = control.get('destination')?.value;
    return destination === currentPhone ? { samePhone: true } : null;
  };
}

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="transfer-card">
      <h2>Transférer de l'argent</h2>
      <form [formGroup]="transferForm" (ngSubmit)="onSubmit()">
        
        <div>
          <label>Numéro destinataire (+221...)</label>
          <input formControlName="destination" type="text" placeholder="+221770000002" />
          <span *ngIf="transferForm.errors?.['samePhone']" class="error">
            Vous ne pouvez pas envoyer de l'argent à vous-même.
          </span>
        </div>

        <div>
          <label>Montant</label>
          <input formControlName="amount" type="number" />
        </div>

        <button type="submit" [disabled]="transferForm.invalid">Envoyer</button>
      </form>
    </div>
  `
})
export class TransferComponent {
  private fb = inject(FormBuilder);
  private walletApi = inject(WalletApiService);
  private balanceStore = inject(BalanceStore);

  // Simulation de l'utilisateur connecté
  readonly currentPhone = '+221770000001'; 

  transferForm: FormGroup = this.fb.group({
    destination: ['', [Validators.required, Validators.pattern(/^\+221(77|78|76|70|75)\d{7}$/)]],
    amount: [null, [Validators.required, Validators.min(100)]],
    description: ['']
  }, { validators: differentPhoneValidator(this.currentPhone) });

  onSubmit() {
    if (this.transferForm.valid) {
      const payload = {
        senderPhone: this.currentPhone,
        receiverPhone: this.transferForm.value.destination,
        amount: this.transferForm.value.amount
      };

      this.walletApi.transfer(payload).subscribe({
        next: () => {
          alert('Transfert réussi !');
          // Mise à jour réactive du solde global
          this.balanceStore.refreshBalance(this.currentPhone);
          this.transferForm.reset();
        },
        error: (err) => alert('Erreur: Fonds insuffisants ou compte introuvable.')
      });
    }
  }
}