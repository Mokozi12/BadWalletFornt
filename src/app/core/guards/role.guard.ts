// src/app/core/guards/role.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const roleGuard = (expectedRole: 'CLIENT' | 'AGENT'): CanActivateFn => {
  return () => {
    const router = inject(Router);
    
    // Simulation d'une récupération du rôle de l'utilisateur connecté (depuis un AuthService ou le localStorage)
    const userRole = localStorage.getItem('userRole') || 'CLIENT'; 

    if (userRole === expectedRole) {
      return true; // Accès autorisé
    }

    // Redirection en cas d'accès non autorisé
    alert("Accès refusé : Vous n'avez pas les permissions nécessaires.");
    router.navigate(['/dashboard']);
    return false;
  };
};