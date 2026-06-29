// src/app/shared/pipes/phone-format.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'phoneFormat',
  standalone: true
})
export class PhoneFormatPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    // Nettoie la chaîne
    const cleanValue = value.replace(/\s+/g, '');
    
    // Format attendu : +221771234567 -> +221 77 123 45 67
    if (cleanValue.startsWith('+221') && cleanValue.length === 13) {
      return `${cleanValue.substring(0, 4)} ${cleanValue.substring(4, 6)} ${cleanValue.substring(6, 9)} ${cleanValue.substring(9, 11)} ${cleanValue.substring(11, 13)}`;
    }
    return value;
  }
}