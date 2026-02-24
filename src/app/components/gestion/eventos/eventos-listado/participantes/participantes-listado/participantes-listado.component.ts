import {Component, computed, inject, Inject, OnInit, signal, Signal, WritableSignal} from '@angular/core';
import {AgGridAngularCustomComponent} from "~shared/components/ag-grid-angular-custom/ag-grid-angular-custom.component";
import {MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle} from "@angular/material/card";
import {ColDef} from "ag-grid-community";
import {TbCertificateService, TbParticipanteService} from "app/services";
import {TbEvento, TbParticipante} from "~interfaces/index";
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {MatButton} from "@angular/material/button";
import {MatIcon} from "@angular/material/icon";
import {
  ParticipantesRegistroComponent
} from "app/components/gestion/eventos/eventos-listado/participantes/participantes-registro/participantes-registro.component";
import {
  EstadoParticipanteEnum,
  stringAEnumParticipante,
  valueAStringParticipante
} from "~shared/enums/EstadoParticipanteEnum";
import {MenuOption} from "~shared/classes/ActionButtonsComponent";
import {EstadoEventoEnum} from "~shared/enums/EstadoEventoEnum";
import {ToastUtilService} from "~shared/components/toast-util/toast-util.service";
import {MessageUtilService} from "~shared/components/message-util/message-util.service";

interface ParticipantesDialogData {
  evento: TbEvento;
}

@Component({
  selector: 'app-participantes-listado',
  imports: [
    AgGridAngularCustomComponent,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardTitle,
    MatButton,
    MatIcon,
    MatCardFooter
  ],
  templateUrl: './participantes-listado.component.html',
  styleUrls: ['./participantes-listado.component.scss']
})
export class ParticipantesListadoComponent implements OnInit {
  private readonly _tbParticipanteService: TbParticipanteService = inject(TbParticipanteService);
  private readonly _tbCertificateService: TbCertificateService = inject(TbCertificateService);
  private readonly _matDialog: MatDialog = inject(MatDialog);
  private readonly _dialogRef: MatDialogRef<ParticipantesListadoComponent> = inject(MatDialogRef<ParticipantesListadoComponent>);
  private readonly _toastUtilService = inject(ToastUtilService);
  private readonly _messageUtilService = inject(MessageUtilService);


  rowData = signal<TbParticipante[]>([]);

  countParticipantes = computed(() => this.data.evento.maxParticipantes - this.rowData().length );

  disabledAdd = computed(() =>
    this.countParticipantes() === 0 || this.evento.estado !== EstadoEventoEnum.Programado
  );

  evento: TbEvento;

  colDefs: ColDef[] = [
    {
      field: "tbPersona.dni",
      headerName: "DNI",
      width: 120
    },
    {
      field: "tbPersona.nombres",
      headerName: "Nombres",
      valueGetter: (params) => {
        return params.data?.tbPersona?.nombres || '';
      }
    },
    {
      field: "tbPersona.apellidoPaterno",
      headerName: "Apellidos",
      valueGetter: (params) => {
        const paterno = params.data?.tbPersona?.apellidoPaterno || '';
        const materno = params.data?.tbPersona?.apellidoMaterno || '';
        return `${paterno} ${materno}`.trim();
      }
    },
    {
      field: "tbPersona.email",
      headerName: "Email",
      valueGetter: (params) => {
        return params.data?.tbPersona?.email || '';
      }
    },
    {
      field: "tbPersona.telefono",
      headerName: "Teléfono",
      width: 120,
      valueGetter: (params) => {
        return params.data?.tbPersona?.telefono || '';
      }
    },
    {
      field: "estado",
      headerName: "Estado",
      width: 120,
      cellRenderer: (params: any) => {
        const estado = stringAEnumParticipante(valueAStringParticipante(params.value)) || 'Pendiente';
        const colorClass =
          estado === EstadoParticipanteEnum.Activo ? 'text-success' :
            estado === EstadoParticipanteEnum.Inactivo ? 'text-danger' : estado === EstadoParticipanteEnum.Completado ? 'text-purple' : 'text-warning';
        return `<span class="${colorClass} font-weight-bold"> <strong>${valueAStringParticipante(params.value)}</strong> </span>`;
      }
    },
    {
      field: "fechaInscripcion",
      headerName: "Fecha Inscripción",
      width: 150,
      valueFormatter: (params) => {
        if (params.value) {
          return new Date(params.value).toLocaleDateString('es-ES');
        }
        return '';
      }
    },
    {
      field: "nota",
      headerName: "Nota",
      width: 80,
      cellRenderer: (params: any) => {
        if (params.value !== null && params.value !== undefined) {
          return params.value.toFixed(1);
        }
        return '-';
      }
    }
  ];

  menuOptions: MenuOption[] = [
    {
      label: 'Descargar Certificado en formato WORD',
      icon: 'download',
      action: "downloadWord",
      color: '#00A1FF',
      disabled: (rowData) => this.evento.estado !== EstadoEventoEnum.Finalizado || rowData.estado !== EstadoParticipanteEnum.Activo,
    },
    {
      label: 'Descargar Certificado en formato PDF',
      icon: 'picture_as_pdf',
      action: "downloadPdf",
      color: '#DC3545',
      disabled: (rowData) => this.evento.estado !== EstadoEventoEnum.Finalizado || rowData.estado !== EstadoParticipanteEnum.Activo,
    },
  ];

  constructor(@Inject(MAT_DIALOG_DATA) public data: ParticipantesDialogData) {
    this.evento = data.evento;
  }

  ngOnInit(): void {
    this.loadParticipantes();
  }

  private loadParticipantes(): void {
    if (!this.data.evento.id) return;

    this._tbParticipanteService.findAllByIdEvento(this.data.evento.id).subscribe({
      next: (res) => {
        this.rowData.set(res);
      },
      error: (error) => {
        this._toastUtilService.error('Error al cargar los participantes');
      }
    });
  }

  // Eventos del grid
  onGridReady(event: any) {
  }

  // Eventos de los botones
  onAdd() {
    const data = {
      action: 'Registrar' as const,
      title: 'Registrar Participante',
      participante: {
        tbEvento: this.data.evento,
        estado: 'Activo',
        fechaInscripcion: new Date().toISOString().split('T')[0]
      } as TbParticipante,
      evento: this.data.evento
    };

    const dialogRef = this._matDialog.open(ParticipantesRegistroComponent, {
      width: '1300px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        if (result.action === 'create') {
          this._toastUtilService.success('Participante registrado exitosamente');
          this.loadParticipantes();
        }
      }
    });
  }

  onEdit(rowData: TbParticipante) {
    const data = {
      action: 'Editar' as const,
      title: 'Editar Participante',
      participante: rowData,
      evento: this.data.evento
    };

    const dialogRef = this._matDialog.open(ParticipantesRegistroComponent, {
      width: '1300px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        if (result.action === 'update') {
          this._toastUtilService.success('Participante actualizado exitosamente');
          this.loadParticipantes();
        }
      }
    });
  }

  onView(rowData: TbParticipante) {
    const data = {
      action: 'Ver' as const,
      title: 'Detalles del Participante',
      participante: rowData,
      evento: this.data.evento,
      readOnly: true
    };

    this._matDialog.open(ParticipantesRegistroComponent, {
      width: '800px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data
    });
  }

  async onDownload(rowData: TbParticipante) {
    if (!rowData.tbPersona?.id || !rowData.tbEvento?.id) {
      this._toastUtilService.error('Datos del participante incompletos');
      return;
    }

    try {
      // Mostrar mensaje de carga
      this._toastUtilService.info('Generando certificado Word...');

      // Llamar al servicio para generar y descargar el certificado Word
      await this._tbCertificateService.downloadCertificate(
        rowData.tbEvento.id,
        rowData.tbPersona.id,
        rowData
      );

      this._toastUtilService.success('Certificado Word generado y descargado exitosamente');

    } catch (error: any) {
      // Manejar diferentes tipos de errores
      let errorMessage = 'Error al generar el certificado Word';

      if (error.status === 400) {
        errorMessage = 'No se pudo generar el certificado: datos del participante inválidos';
      } else if (error.status === 404) {
        errorMessage = 'No se encontró el formato de certificado para este evento';
      } else if (error.status === 500) {
        errorMessage = 'Error interno del servidor al generar el certificado';
      } else if (error.error && error.error.message) {
        errorMessage = error.error.message;
      }

      this._toastUtilService.error(errorMessage);
    }
  }

  async onDownloadPdf(rowData: TbParticipante) {

    if (!rowData.tbPersona?.id || !rowData.tbEvento?.id) {
      this._toastUtilService.error('Datos del participante incompletos');
      return;
    }

    try {
      // Mostrar mensaje de carga
      this._toastUtilService.info('Generando certificado PDF...');

      // Llamar al servicio para generar y descargar el certificado PDF
      await this._tbCertificateService.downloadCertificatePdf(
        rowData.tbEvento.id,
        rowData.tbPersona.id,
        rowData
      );

      this._toastUtilService.success('Certificado PDF generado y descargado exitosamente');

    } catch (error: any) {
      // Manejar diferentes tipos de errores
      let errorMessage = 'Error al generar el certificado PDF';

      if (error.status === 400) {
        errorMessage = 'No se pudo generar el certificado: datos del participante inválidos';
      } else if (error.status === 404) {
        errorMessage = 'No se encontró el formato de certificado para este evento';
      } else if (error.status === 500) {
        errorMessage = 'Error interno del servidor al generar el certificado';
      } else if (error.error && error.error.message) {
        errorMessage = error.error.message;
      }

      this._toastUtilService.error(errorMessage);
    }
  }

  onDelete(rowData: TbParticipante) {

    const nombreCompleto = `${rowData.tbPersona?.nombres || ''} ${rowData.tbPersona?.apellidoPaterno || ''}`.trim();
    const confirmMessage = this._messageUtilService.confirm('Eliminar participante', `¿Estás seguro de eliminar al participante "${nombreCompleto}" (DNI: ${rowData.tbPersona?.dni})?`)

    confirmMessage.subscribe(res => {
      if (res) {
        this._tbParticipanteService.delete(rowData).subscribe({
          next: (response) => {
            this._toastUtilService.success('Participante eliminado exitosamente');
            this.loadParticipantes();
          },
          error: (error) => {
            this._toastUtilService.error('Error al eliminar el participante');
          }
        });
      }
    })
  }

  onClose() {
    this._dialogRef.close();
  }

  onMenuAction($event: { action: string; data: any }) {
    switch ($event.action) {
      case 'downloadWord':
        this.onDownload($event.data);
        break;
      case 'downloadPdf':
        this.onDownloadPdf($event.data);
        break;
    }
  }

  async exportar(ctx: any) {
    if (!this.data.evento?.id) {
      this._toastUtilService.error('No se encontró el ID del evento');
      return;
    }

    try {
      this._toastUtilService.info('Generando ZIP de certificados (PDF)...');

      await this._tbCertificateService.downloadCertificatesZipPdf(
        this.data.evento.id,
        {codigo: this.data.evento.codigo}
      );

      this._toastUtilService.success('ZIP descargado exitosamente');
    } catch (error: any) {

      let errorMessage = 'Error al generar el ZIP de certificados';

      if (error?.status === 400) errorMessage = 'Solicitud inválida para generar el ZIP';
      else if (error?.status === 404) errorMessage = 'No se encontraron participantes o formato de certificado';
      else if (error?.status === 500) errorMessage = 'Error interno del servidor al generar el ZIP';

      this._toastUtilService.error(errorMessage);
    }
  }
}
