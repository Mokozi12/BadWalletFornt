// src/app/core/interceptors/error.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = "Une erreur inconnue est survenue.";

      if (error.error instanceof ErrorEvent) {
        // Erreur côté client (ex: problème réseau local)
        errorMessage = `Erreur : ${error.error.message}`;
      } else {
        // Erreur renvoyée par le backend (BadWallet API)
        if (error.status === 400) {
          errorMessage = error.error?.message || "Action impossible (Fonds insuffisants ou données invalides).";
        } else if (error.status === 404) {
          errorMessage = "Ressource introuvable (Compte ou client inexistant).";
        } else if (error.status === 500) {
          errorMessage = "Erreur interne du serveur BadWallet.";
        }
      }

      // UX : Affichage immédiat à l'utilisateur (remplaçable par un service Toast/Snackbar)
      alert(`⚠️ ${errorMessage}`);

      return throwError(() => new Error(errorMessage));
    })
  );
};