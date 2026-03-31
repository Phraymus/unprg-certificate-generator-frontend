import {Component, Inject, OnInit, inject} from '@angular/core';
import {MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle} from "@angular/material/card";
import {MAT_DIALOG_DATA, MatDialogRef, MatDialogModule} from '@angular/material/dialog';
import {FormBuilder, FormGroup, Validators, ReactiveFormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatNativeDateModule} from '@angular/material/core';
import {MatSelectModule} from '@angular/material/select';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {CommonModule, NgIf} from '@angular/common';
import {TbEvento, TbUsuario} from "~shared/interfaces";
import {TbEventoService, TbUsuarioService} from "app/services";
import {DateUtil} from "~shared/classes/DateUtil";
import {ToastUtilService} from "~shared/components/toast-util/toast-util.service";

interface DialogData {
  action: 'Registrar' | 'Editar' | 'Ver';
  title: string;
  evento: TbEvento;
  readOnly?: boolean;
}

@Component({
  selector: 'app-eventos-registro',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardTitle,
    MatCardFooter,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatCheckboxModule,
    NgIf,
  ],
  templateUrl: './eventos-registro.component.html',
  styleUrl: './eventos-registro.component.scss',
  providers: [],
})
export class EventosRegistroComponent implements OnInit {
  private readonly _formBuilder: FormBuilder = inject(FormBuilder);
  private readonly _tbEventoService: TbEventoService = inject(TbEventoService);
  private readonly _tbUsuarioService: TbUsuarioService = inject(TbUsuarioService);
  private readonly _dialogRef: MatDialogRef<EventosRegistroComponent> = inject(MatDialogRef<EventosRegistroComponent>);
  private readonly _dateUtil: DateUtil = new DateUtil();
  private readonly _toastUtilService = inject(ToastUtilService);

  usuarios: TbUsuario[] = [];

  eventoForm!: FormGroup;
  isLoading = false;
  isEditMode = false;
  isReadOnlyMode = false;
  minDate = new Date();


  constructor(@Inject(MAT_DIALOG_DATA) public data: DialogData) {
    this.isEditMode = this.data.action === 'Editar';
    this.isReadOnlyMode = this.data.action === 'Ver' || this.data.readOnly === true;
  }

  ngOnInit() {
    this.initializeForm();
    this.loadUsuarios();

    if ((this.isEditMode || this.isReadOnlyMode) && this.data.evento) {
      this.loadEventoData();
    }

    if (this.isReadOnlyMode) {
      this.eventoForm.disable();
    }
  }

  private initializeForm() {
    this.eventoForm = this._formBuilder.group({
      codigo: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(10)]],
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      fechaInicio: ['', [Validators.required]],
      fechaFin: ['', [Validators.required]],
      idtbUsuario: ['', [Validators.required]],
      ctrlGrupos: [false],
      maxParticipantes: [{value: null, disabled: true}, [Validators.min(1)]],
      ctrlComprobante: [false],
      observaciones: ['', [Validators.maxLength(500)]],
      estado: ['', [Validators.required, Validators.maxLength(1)]],
      contenidoCertificado: ['', [Validators.maxLength(1000)]],
      tituloCertificado: ['', [Validators.maxLength(100)]],
      fechaCertificado: [''],
      prefijoGrupo: ['', [Validators.maxLength(100), Validators.maxLength(10)]],
      tipoNumeracionGrupo: ['', [Validators.maxLength(1)]],
      numeroLibro: [{value: null, disabled: false}, [Validators.min(1)]],
    }, {
      validators: this.dateRangeValidator
    });

    this.setupCtrlGruposBehavior();
  }

  private setupCtrlGruposBehavior() {
    const ctrl = this.eventoForm.get('ctrlGrupos');
    const max = this.eventoForm.get('maxParticipantes');

    ctrl?.valueChanges.subscribe((enabled: boolean) => {
      if (this.isReadOnlyMode) return;

      if (enabled) {
        max?.enable();
        max?.setValidators([Validators.required, Validators.min(1)]);
      } else {
        max?.reset(null);
        max?.clearValidators();
        max?.disable();
      }
      max?.updateValueAndValidity();
    });
  }


  private loadUsuarios() {
    this._tbUsuarioService.findAll().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
      },
      error: (error) => {
        this._toastUtilService.error('Error al cargar usuarios:' + error);
      }
    });
  }

  private readonly dateRangeValidator = (form: FormGroup) => {
    const fechaInicio = form.get('fechaInicio');
    const fechaFin = form.get('fechaFin');

    if (fechaInicio?.value && fechaFin?.value) {
      const inicio = this._dateUtil.strToDate(fechaInicio.value);
      const fin = this._dateUtil.strToDate(fechaFin.value);

      inicio.setHours(0, 0, 0, 0);
      fin.setHours(0, 0, 0, 0);

      if (fin < inicio) {
        fechaFin?.setErrors({dateRange: true});
        return {dateRange: true};
      }
    }

    if (fechaFin?.hasError('dateRange')) {
      fechaFin?.setErrors(null);
    }

    return null;
  };

  private loadEventoData() {
    if (!this.data.evento) return;

    const evento: any = this.data.evento;

    const ctrlGruposValue = evento.ctrlGrupos === true || evento.ctrlGrupos === '1';
    const ctrlComprobanteValue = evento.ctrlComprobante === true || evento.ctrlComprobante === '1';

    this.eventoForm.patchValue({
      codigo: evento.codigo || '',
      nombre: evento.nombre || '',
      fechaInicio: evento.fechaInicio ? this._dateUtil.strToDate(evento.fechaInicio) : null,
      fechaFin: evento.fechaFin ? this._dateUtil.strToDate(evento.fechaFin) : null,
      idtbUsuario: evento.idtbUsuario ?? evento.tbUsuario?.id ?? '',
      ctrlGrupos: ctrlGruposValue,
      maxParticipantes: evento.maxParticipantes ?? null,
      ctrlComprobante: ctrlComprobanteValue,
      observaciones: evento.observaciones || '',
      estado: evento.estado ?? '1',
      contenidoCertificado: evento.contenidoCertificado || '',
      tituloCertificado: evento.tituloCertificado || '',
      fechaCertificado: evento.fechaCertificado ? this._dateUtil.strToDate(evento.fechaCertificado) : null,
      prefijoGrupo: evento.prefijoGrupo || '',
      tipoNumeracionGrupo: evento.tipoNumeracionGrupo || '',
      numeroLibro: evento.numeroLibro ?? null,
    });

    const max = this.eventoForm.get('maxParticipantes');
    if (!this.isReadOnlyMode) {
      if (ctrlGruposValue) {
        max?.enable();
        max?.setValidators([Validators.required, Validators.min(1)]);
      } else {
        max?.disable();
        max?.clearValidators();
      }
      max?.updateValueAndValidity();
    }
  }

  onSubmit() {
    if (!this.eventoForm.valid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    const formData = this.eventoForm.getRawValue();

    const ctrlGrupos = !!formData.ctrlGrupos;
    const ctrlComprobante = !!formData.ctrlComprobante;

    const eventoData: any = {
      codigo: formData.codigo,
      nombre: formData.nombre,
      fechaInicio: formData.fechaInicio ? this.formatDateToISO(formData.fechaInicio) : undefined,
      fechaFin: formData.fechaFin ? this.formatDateToISO(formData.fechaFin) : undefined,
      tbUsuario: {id: formData.idtbUsuario},
      ctrlGrupos: ctrlGrupos ? '1' : '0',
      maxParticipantes: ctrlGrupos ? formData.maxParticipantes : null,
      ctrlComprobante: ctrlComprobante ? '1' : '0',
      observaciones: formData.observaciones || null,
      estado: formData.estado,
      contenidoCertificado: formData.contenidoCertificado || null,
      tituloCertificado: formData.tituloCertificado || null,
      fechaCertificado: formData.fechaCertificado ? this.formatDateToISO(formData.fechaCertificado) : null,
      prefijoGrupo: formData.prefijoGrupo || null,
      tipoNumeracionGrupo: formData.tipoNumeracionGrupo || null,
      numeroLibro: formData.numeroLibro ?? null,
    };

    if (this.isEditMode) {
      eventoData.id = (this.data.evento as any).id;
      this.updateEvento(eventoData);
    } else {
      this.createEvento(eventoData);
    }
  }

  private formatDateToISO(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private createEvento(eventoData: TbEvento) {
    this._tbEventoService.insert(eventoData).subscribe({
      next: (evento) => {
        this.isLoading = false;
        this._dialogRef.close({success: true, data: evento, action: 'create'});
      },
      error: (error) => {
        this.isLoading = false;
        this._toastUtilService.error('Error al crear evento:' + error);
      }
    });
  }

  private updateEvento(eventoData: TbEvento) {
    this._tbEventoService.update(eventoData).subscribe({
      next: (evento) => {
        this.isLoading = false;
        this._dialogRef.close({success: true, data: evento, action: 'update'});
      },
      error: (error) => {
        this.isLoading = false;
        this._toastUtilService.error('Error al editar el evento:' + error);
      }
    });
  }

  private markFormGroupTouched() {
    Object.keys(this.eventoForm.controls).forEach(key => {
      this.eventoForm.get(key)?.markAsTouched();
    });
  }

  onCancel() {
    this._dialogRef.close({success: false});
  }

  get f() {
    return this.eventoForm.controls;
  }

  getErrorMessage(fieldName: string): string {
    const control = this.eventoForm.get(fieldName);

    if (control?.hasError('required')) {
      return `${this.getFieldLabel(fieldName)} es requerido`;
    }

    if (control?.hasError('minlength')) {
      const minLength = control.errors?.['minlength'].requiredLength;
      return `Mínimo ${minLength} caracteres`;
    }

    if (control?.hasError('maxlength')) {
      const maxLength = control.errors?.['maxlength'].requiredLength;
      return `Máximo ${maxLength} caracteres`;
    }

    if (control?.hasError('min')) {
      return `Debe ser mayor o igual a ${control.errors?.['min'].min}`;
    }

    if (control?.hasError('dateRange')) {
      return 'La fecha de fin debe ser posterior a la fecha de inicio';
    }

    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      codigo: 'Código',
      nombre: 'Nombre del evento',
      fechaInicio: 'Fecha de inicio',
      fechaFin: 'Fecha de fin',
      idtbUsuario: 'Usuario responsable',
      ctrlGrupos: 'Control de grupos',
      maxParticipantes: 'Máx. participantes',
      ctrlComprobante: 'Control de comprobantes',
      observaciones: 'Observaciones',
      estado: 'Estado',
    };
    return labels[fieldName] || fieldName;
  }

  getMinEndDate(): Date {
    const fechaInicio = this.eventoForm.get('fechaInicio')?.value;
    if (fechaInicio) return this._dateUtil.strToDate(fechaInicio);
    return this.minDate;
  }

  onStartDateChange() {
    const fechaInicio = this.eventoForm.get('fechaInicio')?.value;
    const fechaFin = this.eventoForm.get('fechaFin')?.value;

    if (fechaInicio && fechaFin && fechaFin < fechaInicio) {
      this.eventoForm.get('fechaFin')?.setValue(null);
    }
  }

  getEventStatus(): string {
    const fechaInicio = this.eventoForm.get('fechaInicio')?.value;
    const fechaFin = this.eventoForm.get('fechaFin')?.value;

    if (!fechaInicio || !fechaFin) return 'Sin fechas';

    const hoy = new Date();
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    hoy.setHours(0, 0, 0, 0);
    inicio.setHours(0, 0, 0, 0);
    fin.setHours(0, 0, 0, 0);

    if (hoy < inicio) return 'Próximo';
    if (hoy >= inicio && hoy <= fin) return 'En curso';
    return 'Finalizado';
  }

  getDuracionEvento(): number {
    const fechaInicio = this.eventoForm.get('fechaInicio')?.value;
    const fechaFin = this.eventoForm.get('fechaFin')?.value;
    if (!fechaInicio || !fechaFin) return 0;

    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    const diffTime = Math.abs(fin.getTime() - inicio.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1;
  }
}
