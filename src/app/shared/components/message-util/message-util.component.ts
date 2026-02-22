import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export type ModalType = 'success' | 'error' | 'warning' | 'info' | 'question' | 'loading' | 'custom';

export interface ModalButton {
  label: string;
  value: any;
  color?: 'primary' | 'accent' | 'warn';
  variant?: 'flat' | 'stroked' | 'icon';
  icon?: string;
  disabled?: boolean;
  tooltip?: string;
}

export interface ModalConfig {
  type: ModalType;
  title: string;
  message?: string;
  detail?: string;
  icon?: string;
  buttons?: ModalButton[];
  showCloseButton?: boolean;
  disableClose?: boolean;
  width?: string;
  customIconColor?: string;
  htmlMessage?: string;
  list?: string[];
  loadingText?: string;
}

export interface ModalResult {
  confirmed: boolean;
  value?: any;
}

const TYPE_CONFIG: Record<ModalType, { icon: string; color: string; headerClass: string }> = {
  success: { icon: 'check_circle',     color: '#4caf50', headerClass: 'header-success' },
  error:   { icon: 'cancel',           color: '#f44336', headerClass: 'header-error'   },
  warning: { icon: 'warning',          color: '#ff9800', headerClass: 'header-warning' },
  info:    { icon: 'info',             color: '#2196f3', headerClass: 'header-info'    },
  question:{ icon: 'help',             color: '#b09527', headerClass: 'header-question'},
  loading: { icon: 'hourglass_empty',  color: '#607d8b', headerClass: 'header-loading' },
  custom:  { icon: 'star',             color: '#795548', headerClass: 'header-custom'  },
};

@Component({
  selector: 'app-message-util',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    NgClass,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './message-util.component.html',
  styleUrls: ['./message-util.component.scss'],
})
export class MessageUtilComponent {
  typeConfig = TYPE_CONFIG;

  constructor(
    public dialogRef: MatDialogRef<MessageUtilComponent>,
    @Inject(MAT_DIALOG_DATA) public config: ModalConfig,
  ) {
    if (config.disableClose) {
      dialogRef.disableClose = true;
    }
  }

  get resolvedIcon(): string {
    return this.config.icon || this.typeConfig[this.config.type]?.icon || 'info';
  }

  get resolvedColor(): string {
    return this.config.customIconColor || this.typeConfig[this.config.type]?.color || '#2196f3';
  }

  get resolvedHeaderClass(): string {
    return this.typeConfig[this.config.type]?.headerClass || 'header-info';
  }

  get isLoading(): boolean {
    return this.config.type === 'loading';
  }

  get defaultButtons(): ModalButton[] {
    if (this.config.type === 'question') {
      return [
        { label: 'Cancelar', value: false, color: 'warn',    variant: 'stroked', icon: 'close'  },
        { label: 'Confirmar',value: true,  color: 'primary', variant: 'flat',    icon: 'check'  },
      ];
    }
    if (this.config.type === 'loading') {
      return [];
    }
    return [
      { label: 'Cerrar', value: 'close', color: 'primary', variant: 'flat', icon: 'close' },
    ];
  }

  get buttons(): ModalButton[] {
    return this.config.buttons ?? this.defaultButtons;
  }

  onButtonClick(button: ModalButton): void {
    if (button.disabled) return;
    const result: ModalResult = {
      confirmed: button.value === true || button.value === 'confirm',
      value: button.value,
    };
    this.dialogRef.close(result);
  }

  onClose(): void {
    this.dialogRef.close({ confirmed: false, value: null } as ModalResult);
  }
}
