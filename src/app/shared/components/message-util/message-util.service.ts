import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  MessageUtilComponent,
  ModalConfig,
  ModalResult,
  ModalButton,
} from './message-util.component';

@Injectable({ providedIn: 'root' })
export class MessageUtilService {
  private _dialog = inject(MatDialog);

  // ─── MÉTODO BASE ───────────────────────────────────────────────────────────

  open(config: ModalConfig): MatDialogRef<MessageUtilComponent, ModalResult> {
    return this._dialog.open(MessageUtilComponent, {
      data: config,
      width: config.width || 'auto',
      maxWidth: '95vw',
      disableClose: config.disableClose ?? false,
      panelClass: 'message-util-panel',
    });
  }

  // ─── ATAJOS RÁPIDOS ────────────────────────────────────────────────────────

  success(title: string, message?: string, detail?: string): Observable<ModalResult> {
    return this.open({ type: 'success', title, message, detail }).afterClosed().pipe(
      map(result => result ?? { confirmed: false })
    );
  }

  error(title: string, message?: string, detail?: string): Observable<ModalResult> {
    return this.open({ type: 'error', title, message, detail }).afterClosed().pipe(
      map(result => result ?? { confirmed: false })
    );
  }

  warning(title: string, message?: string, detail?: string): Observable<ModalResult> {
    return this.open({ type: 'warning', title, message, detail }).afterClosed().pipe(
      map(result => result ?? { confirmed: false })
    );
  }

  info(title: string, message?: string, detail?: string): Observable<ModalResult> {
    return this.open({ type: 'info', title, message, detail }).afterClosed().pipe(
      map(result => result ?? { confirmed: false })
    );
  }

  // ─── CONFIRMACIÓN ─────────────────────────────────────────────────────────

  confirm(
    title: string,
    message?: string,
    options?: {
      detail?: string;
      confirmLabel?: string;
      cancelLabel?: string;
      confirmIcon?: string;
      cancelIcon?: string;
      disableClose?: boolean;
    }
  ): Observable<boolean> {
    const buttons: ModalButton[] = [
      {
        label: options?.cancelLabel  || 'Cancelar',
        value: false,
        color: 'warn',
        variant: 'stroked',
        icon: options?.cancelIcon || 'close',
      },
      {
        label: options?.confirmLabel || 'Confirmar',
        value: true,
        color: 'primary',
        variant: 'flat',
        icon: options?.confirmIcon || 'check',
      },
    ];

    return this.open({
      type: 'question',
      title,
      message,
      detail: options?.detail,
      buttons,
      disableClose: options?.disableClose ?? true,
    }).afterClosed().pipe(
      map(result => result?.confirmed ?? false)
    );
  }

  // ─── CONFIRMACIÓN DE ELIMINACIÓN ──────────────────────────────────────────

  confirmDelete(itemName?: string): Observable<boolean> {
    return this.confirm(
      '¿Eliminar registro?',
      itemName
        ? `¿Está seguro de que desea eliminar "${itemName}"? Esta acción no se puede deshacer.`
        : '¿Está seguro de que desea eliminar este registro? Esta acción no se puede deshacer.',
      {
        confirmLabel: 'Eliminar',
        confirmIcon: 'delete',
        cancelLabel: 'Cancelar',
        disableClose: true,
      }
    );
  }

  // ─── PREGUNTA CON MÚLTIPLES OPCIONES ──────────────────────────────────────

  question(
    title: string,
    message: string,
    buttons: ModalButton[],
    options?: { detail?: string; disableClose?: boolean; width?: string }
  ): Observable<ModalResult> {
    return this.open({
      type: 'question',
      title,
      message,
      detail: options?.detail,
      buttons,
      disableClose: options?.disableClose ?? true,
      width: options?.width,
    }).afterClosed().pipe(
      map(result => result ?? { confirmed: false })
    );
  }

  // ─── LOADING ──────────────────────────────────────────────────────────────

  showLoading(title: string = 'Procesando...', loadingText?: string): MatDialogRef<MessageUtilComponent, ModalResult> {
    return this.open({
      type: 'loading',
      title,
      loadingText,
      showCloseButton: false,
      disableClose: true,
    });
  }

  // ─── LISTA DE ITEMS ───────────────────────────────────────────────────────

  list(
    title: string,
    message: string,
    list: string[],
    type: 'info' | 'warning' | 'success' | 'error' = 'info',
    detail?: string
  ): Observable<ModalResult> {
    return this.open({ type, title, message, list, detail }).afterClosed().pipe(
      map(result => result ?? { confirmed: false })
    );
  }

  // ─── CUSTOM COMPLETO ──────────────────────────────────────────────────────

  custom(config: ModalConfig): Observable<ModalResult> {
    return this.open(config).afterClosed().pipe(
      map(result => result ?? { confirmed: false })
    );
  }
}
