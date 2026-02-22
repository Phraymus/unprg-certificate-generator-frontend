import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NgClass, NgIf } from '@angular/common';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
  showClose?: boolean;
  showProgress?: boolean;
}

const TOAST_CONFIG: Record<ToastType, { icon: string; color: string }> = {
  success: { icon: 'check_circle', color: '#4caf50' },
  error:   { icon: 'cancel',       color: '#f44336' },
  warning: { icon: 'warning',      color: '#ff9800' },
  info:    { icon: 'info',         color: '#2196f3' },
};

@Component({
  selector: 'app-toast-util',
  standalone: true,
  imports: [MatIconModule, MatButtonModule, NgClass, NgIf],
  template: `
    <div class="toast-wrapper" [ngClass]="'toast-' + data.type">

      <div class="toast-progress" *ngIf="data.showProgress !== false && data.duration"
           [style.animation-duration]="data.duration + 'ms'">
      </div>

      <div class="toast-body">
        <div class="toast-icon-wrap" [style.background-color]="typeConfig.color + '22'">
          <mat-icon [style.color]="typeConfig.color">{{ typeConfig.icon }}</mat-icon>
        </div>

        <div class="toast-text">
          <span class="toast-title" *ngIf="data.title">{{ data.title }}</span>
          <span class="toast-message">{{ data.message }}</span>
        </div>

        <button
          *ngIf="data.showClose !== false"
          mat-icon-button
          type="button"
          class="toast-close"
          (click)="dismiss()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

    </div>
  `,
  styles: [`
    :host { display: block; }

    .toast-wrapper {
      position: relative;
      border-radius: 8px;
      overflow: hidden;
      min-width: 300px;
      max-width: 420px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.18);
      background: #fff;
      border-left: 5px solid;
    }

    .toast-success { border-color: #4caf50; }
    .toast-error   { border-color: #f44336; }
    .toast-warning { border-color: #ff9800; }
    .toast-info    { border-color: #2196f3; }

    .toast-progress {
      position: absolute;
      top: 0; left: 0;
      height: 3px;
      width: 100%;
      background: currentColor;
      opacity: 0.3;
      animation: progress linear forwards;
      transform-origin: left;
    }

    @keyframes progress {
      from { transform: scaleX(1); }
      to   { transform: scaleX(0); }
    }

    .toast-body {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
    }

    .toast-icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      flex-shrink: 0;

      mat-icon {
        font-size: 22px;
        width: 22px;
        height: 22px;
      }
    }

    .toast-text {
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 2px;
    }

    .toast-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: #222;
      line-height: 1.3;
    }

    .toast-message {
      font-size: 0.825rem;
      color: #555;
      line-height: 1.4;
    }

    .toast-close {
      flex-shrink: 0;
      width: 30px;
      height: 30px;
      line-height: 30px;
      color: #999;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      &:hover { color: #333; }
    }
  `],
})
export class ToastUtilComponent {
  typeConfig = TOAST_CONFIG[this.data.type];

  constructor(
    @Inject(MAT_SNACK_BAR_DATA) public data: ToastData,
    private snackBarRef: MatSnackBarRef<ToastUtilComponent>,
  ) {}

  dismiss(): void {
    this.snackBarRef.dismiss();
  }
}
