// src/app/shared/pipes/xof.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ 
  name: 'xof', 
  standalone: true 
})
export class XofPipe implements PipeTransform {
  transform(value: number): string {
    if (value == null) return '0 XOF';
    return new Intl.NumberFormat('fr-SN', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0
    }).format(value);
  }
}