import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { ToastUtilComponent, ToastData, ToastType } from './toast-util.component';

export interface ToastOptions {
  title?: string;
  duration?: number;
  showClose?: boolean;
  showProgress?: boolean;
}

const DEFAULT_DURATION = 4000;

@Injectable({ providedIn: 'root' })
export class ToastUtilService {
  private _snackBar = inject(MatSnackBar);

  // ─── MÉTODO BASE ───────────────────────────────────────────────────────────

  show(
    type: ToastType,
    message: string,
    options?: ToastOptions,
  ): MatSnackBarRef<ToastUtilComponent> {
    const duration = options?.duration ?? DEFAULT_DURATION;

    return this._snackBar.openFromComponent(ToastUtilComponent, {
      data: {
        type,
        message,
        title: options?.title,
        duration,
        showClose: options?.showClose ?? true,
        showProgress: options?.showProgress ?? true,
      } as ToastData,
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: [`toast-panel-${type}`],
    });
  }

  // ─── ATAJOS RÁPIDOS ────────────────────────────────────────────────────────

  success(message: string, options?: ToastOptions): MatSnackBarRef<ToastUtilComponent> {
    return this.show('success', message, { title: 'Éxito', ...options });
  }

  error(message: string, options?: ToastOptions): MatSnackBarRef<ToastUtilComponent> {
    return this.show('error', message, { title: 'Error', duration: 6000, ...options });
  }

  warning(message: string, options?: ToastOptions): MatSnackBarRef<ToastUtilComponent> {
    return this.show('warning', message, { title: 'Advertencia', ...options });
  }

  info(message: string, options?: ToastOptions): MatSnackBarRef<ToastUtilComponent> {
    return this.show('info', message, { title: 'Información', ...options });
  }

  // ─── SIN CIERRE AUTOMÁTICO ────────────────────────────────────────────────

  persistent(
    type: ToastType,
    message: string,
    options?: Omit<ToastOptions, 'duration'>,
  ): MatSnackBarRef<ToastUtilComponent> {
    return this.show(type, message, { ...options, duration: 0, showProgress: false });
  }

  // ─── CERRAR TODOS ─────────────────────────────────────────────────────────

  dismissAll(): void {
    this._snackBar.dismiss();
  }
}
