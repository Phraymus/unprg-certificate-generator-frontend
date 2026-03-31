import {Component, inject, OnInit} from '@angular/core';
import {AgGridAngularCustomComponent} from "~shared/components/ag-grid-angular-custom/ag-grid-angular-custom.component";
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from "@angular/material/card";
import {ColDef} from "ag-grid-community";
import {TbEventoService} from "app/services";
import {TbEvento} from "~shared/interfaces";
import {MatDialog} from "@angular/material/dialog";
import {EventosRegistroComponent} from "app/components/gestion/eventos/eventos-registro/eventos-registro.component";
import {MatSnackBar} from '@angular/material/snack-bar';
import {MenuOption} from "~shared/classes/ActionButtonsComponent";
import {
  ParticipantesListadoComponent
} from "app/components/gestion/eventos/eventos-listado/participantes/participantes-listado/participantes-listado.component";
import {
  AsignarFormatoListadoComponent
} from "app/components/gestion/eventos/eventos-listado/asignar-formato/asignar-formato-listado/asignar-formato-listado.component";
import {DateUtil} from "~shared/classes/DateUtil";
import {DateFormat} from "~shared/enums/EnumDateFormat";
import {EstadoEventoEnum, valueAStringEvento} from "~shared/enums/EstadoEventoEnum";
import {MessageUtilService} from "~shared/components/message-util/message-util.service";
import {ToastUtilService} from "~shared/components/toast-util/toast-util.service";

@Component({
  selector: 'app-eventos-listado',
  imports: [
    AgGridAngularCustomComponent,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardTitle
  ],
  templateUrl: './eventos-listado.component.html',
  styleUrl: './eventos-listado.component.scss'
})
export class EventosListadoComponent implements OnInit {
  private readonly _tbEventoService: TbEventoService = inject(TbEventoService);
  private readonly _matDialog: MatDialog = inject(MatDialog);
  private readonly _snackBar: MatSnackBar = inject(MatSnackBar);
  private readonly _dateUtil: DateUtil = new DateUtil();
  private readonly _messageUtilService = inject(MessageUtilService);
  private readonly _toastUtilService = inject(ToastUtilService);

  rowData: TbEvento[] = [];

  colDefs: ColDef[] = [
    {field: "codigo", headerName: "Código", width: 120, minWidth: 120, pinned: 'left'},
    {field: "nombre", headerName: "Nombre del Evento", width: 500, minWidth: 700, flex: 1},
    {
      field: "estado",
      headerName: "Estado",
      width: 150,
      minWidth: 150,
      valueGetter: (params) => {
        if (params.data?.estado === '2' || params.data?.estado === '1') {
          const hoy = new Date();
          const inicio = this._dateUtil.strToDate(params.data.fechaInicio);
          const fin = this._dateUtil.strToDate(params.data.fechaFin);

          hoy.setHours(0, 0, 0, 0);
          inicio.setHours(0, 0, 0, 0);
          fin.setHours(0, 0, 0, 0);

          if (hoy < inicio) {
            params.data.estado = '1';
            return 'Programado';
          } else {
            params.data.estado = '2';
            return 'En curso';
          }
        }
        return valueAStringEvento(params.data?.estado);
      },
      cellStyle: (params) => {
        const estado = params.value;
        switch (estado) {
          case 'Programado':
            return {color: '#1976d2', fontWeight: 'bold'};
          case 'En curso':
            return {color: '#388e3c', fontWeight: 'bold'};
          case 'Finalizado':
            return {color: '#800080', fontWeight: 'bold'};
          case 'Cancelado':
            return {color: '#d32f2f', fontWeight: 'bold'};
          default:
            return {color: '#757575', fontStyle: 'italic'};
        }
      }
    },
    {
      field: "fechaInicio",
      headerName: "Fecha Inicio",
      width: 140,
      valueFormatter: (params) => {
        if (params.value) {
          return this._dateUtil.formatDate(params.value, DateFormat.DATE)
        }
        return '';
      }
    },
    {
      field: "fechaFin",
      headerName: "Fecha Fin",
      width: 140,
      valueFormatter: (params) => {
        if (params.value) {
          return this._dateUtil.formatDate(params.value, DateFormat.DATE)
        }
        return '';
      }
    },
    {
      field: "duracion",
      headerName: "Duración",
      width: 100,
      valueGetter: (params) => {
        if (params.data?.fechaInicio && params.data?.fechaFin) {
          const inicio = new Date(params.data.fechaInicio);
          const fin = new Date(params.data.fechaFin);
          const diffTime = Math.abs(fin.getTime() - inicio.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          return `${diffDays} día${diffDays !== 1 ? 's' : ''}`;
        }
        return '';
      }
    }
  ];

  menuOptions: MenuOption[] = [
    {
      icon: 'visibility',
      label: 'Ver participantes',
      action: 'verParticipantes',
      color: '#00A1FF'
    },
    {
      icon: 'folder',
      label: 'Asignar formatos',
      action: 'asignFormato',
      color: '#FFAE1F'
    },
    {
      label: 'Generar enlace de registro',
      icon: 'link',
      action: 'linkGenerate',
      color: 'purple'
    },
    {
      icon: 'cancel',
      label: 'Cancelar evento',
      action: 'cancelarEvento',
      color: '#DC3545',
      visible: (rowData) => rowData.estado === EstadoEventoEnum.Programado
    },
    {
      icon: 'cancel',
      label: 'Finalizar evento',
      action: 'finalizarEvento',
      color: '#DC3545',
      visible: (rowData) => rowData.estado === EstadoEventoEnum.EnCurso
    },
    {
      icon: 'refresh',
      label: 'Reaperturar evento',
      action: 'enableEvento',
      color: '#388E3C',
      visible: (rowData) => rowData.estado === EstadoEventoEnum.Cancelado
    },
  ];

  ngOnInit(): void {
    this.loadEventos();
  }

  private loadEventos(): void {
    this._tbEventoService.findAll().subscribe({
      next: (res) => {
        this.rowData = res;
      },
      error: (error) => {
        this._toastUtilService.error('Error al cargar los eventos');
      }
    });
  }

  onGridReady(event: any) {
  }

  onAdd() {
    const data = {
      action: 'Registrar' as const,
      title: 'Registrar Evento',
      evento: {} as TbEvento
    };

    const dialogRef = this._matDialog.open(EventosRegistroComponent, {
      width: '1600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        if (result.action === 'create') {
          this._toastUtilService.success('Evento creado exitosamente');
          this.loadEventos();
        }
      }
    });
  }

  onEdit(rowData: TbEvento) {
    const data = {
      action: 'Editar' as const,
      title: 'Editar Evento',
      evento: rowData
    };

    const dialogRef = this._matDialog.open(EventosRegistroComponent, {
      width: '1600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        if (result.action === 'update') {
          this._toastUtilService.success('Evento actualizado correctamente.');
          this.loadEventos();
        }
      }
    });
  }

  onView(rowData: TbEvento) {
    const data = {
      action: 'Ver' as const,
      title: 'Detalles del Evento',
      evento: rowData,
      readOnly: true
    };

    this._matDialog.open(EventosRegistroComponent, {
      width: '800px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data
    });
  }

  onDelete(rowData: TbEvento) {

    const confirmMessage = `¿Estás seguro de eliminar el evento "${rowData.nombre}" (${rowData.codigo})?`;

    if (confirm(confirmMessage)) {
      this._tbEventoService.delete(rowData).subscribe({
        next: (response) => {
          this._toastUtilService.success('Evento eliminado exitosamente');
          this.loadEventos();
        },
        error: (error) => {
          this._toastUtilService.error('Error al eliminar el evento');
        }
      });
    }
  }

  handleMenuAction($event: { action: string; data: any }) {
    switch ($event.action) {
      case 'asignFormato':
        this.asignarFormato($event.data);
        break;
      case 'verParticipantes':
        this.verParticipantes($event.data);
        break;
      case 'linkGenerate':
        this.linkGenerate($event.data);
        break;
      case 'cancelarEvento':
        this.updateEstadoEvento($event.data);
        break;
      case 'finalizarEvento':
        this.updateEstadoEvento($event.data, EstadoEventoEnum.Finalizado);
        break;
      case 'enableEvento':
        this.updateEstadoEvento($event.data, EstadoEventoEnum.EnCurso);
        break;
      default:
        this._toastUtilService.warning(`Acción desconocida: ${$event.action}`);
    }
  }

  asignarFormato(tbEvento: TbEvento) {
    const dialogRef = this._matDialog.open(AsignarFormatoListadoComponent, {
      width: '90vw',
      maxWidth: '1200px',
      maxHeight: '90vh',
      data: {
        tbEvento: tbEvento,
      },
      disableClose: true,
      panelClass: 'custom-dialog-container'
    });
  }

  /**
   * Genera el enlace de inscripción pública para el evento y lo copia al portapapeles
   */
  linkGenerate(evento: TbEvento) {
    try {
      // Generar la URL completa del formulario público
      const baseUrl = window.location.origin;
      const registrationUrl = `${baseUrl}/inscripcion/evento/${evento.id}`;

      // Copiar al portapapeles
      navigator.clipboard.writeText(registrationUrl).then(() => {
        // Éxito al copiar
        this._toastUtilService.success('✓ Enlace copiado al portapapeles');

        // Mostrar información adicional del enlace
        this.showLinkInfoSnackbar(evento, registrationUrl);
      }).catch(err => {
        // Error al copiar - método alternativo
        this.copyToClipboardFallback(registrationUrl);
        this._toastUtilService.success('✓ Enlace copiado al portapapeles');
        this.showLinkInfoSnackbar(evento, registrationUrl);
      });

    } catch (error) {
      this._toastUtilService.error('Error al generar el enlace de inscripción');
    }
  }

  updateEstadoEvento(evento: TbEvento, estado: EstadoEventoEnum = EstadoEventoEnum.Cancelado) {
    let title = '';
    let content = '';
    let options = {};
    let wordEstado = '';
    let wordEstado2 = '';

    switch (estado) {
      case EstadoEventoEnum.EnCurso:
        title = 'Reaperturar evento';
        content = `¿Estás seguro de reaperturar el evento "${evento.nombre}" (${evento.codigo})?`;
        wordEstado = 'reaperturar';
        wordEstado2 = 'habilitado';
        break;
      case EstadoEventoEnum.Finalizado:
        title = 'Finalizar evento';
        content = `¿Estás seguro de finalizar el evento "${evento.nombre}" (${evento.codigo})?`;
        options = {detail: 'Esta acción no se puede deshacer.'}
        wordEstado = 'finalizar';
        wordEstado2 = 'finalizado';
        break;
      case EstadoEventoEnum.Cancelado:
        title = 'Cancelar evento';
        content = `¿Estás seguro de cancelar el evento "${evento.nombre}" (${evento.codigo})?`;
        wordEstado = 'cancelar';
        wordEstado2 = 'cancelado';
        break;
    }

    if (estado === EstadoEventoEnum.EnCurso) {
      estado = this.estadoReapertura(evento);
      if (estado === EstadoEventoEnum.Cancelado) {
        this._toastUtilService.error(`El evento ${evento.nombre} (${evento.codigo}) esta fuera del rango de fechas.`);
        return;
      }
    }

    this._messageUtilService.confirm(
      title,
      content,
      options
    ).subscribe(res => {
      if (res) {
        this._tbEventoService.updateEstado(evento.id, estado).subscribe({
          next: (response) => {
            this._toastUtilService.success(`Evento ${wordEstado2} exitosamente`);
            this.loadEventos();
          },
          error: (error) => {
            this._toastUtilService.error(`Error al ${wordEstado}  el evento`);
          }
        });
      }
    })
  }

  estadoReapertura(evento: TbEvento): EstadoEventoEnum {
    if (evento?.fechaInicio && evento?.fechaFin) {
      const hoy = new Date();
      const inicio = this._dateUtil.strToDate(evento.fechaInicio);
      const fin = this._dateUtil.strToDate(evento.fechaFin);

      hoy.setHours(0, 0, 0, 0);
      inicio.setHours(0, 0, 0, 0);
      fin.setHours(0, 0, 0, 0);

      if (hoy < inicio) {
        return EstadoEventoEnum.Programado;
      } else if (hoy >= inicio && hoy <= fin) {
        return EstadoEventoEnum.EnCurso;
      } else {
        return EstadoEventoEnum.Cancelado;
      }
    }
    return EstadoEventoEnum.Cancelado;
  }

  /**
   * Método alternativo para copiar al portapapeles (fallback para navegadores antiguos)
   */
  private copyToClipboardFallback(text: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand('copy');
      textArea.remove();
    } catch (err) {
      textArea.remove();
      throw err;
    }
  }

  /**
   * Muestra un snackbar con información del enlace generado
   */
  private showLinkInfoSnackbar(evento: TbEvento, url: string): void {

    // Mostrar snackbar informativo con mayor duración
    const snackBarRef = this._snackBar.open(
      `Enlace de "${evento.nombre}" copiado al portapapeles`,
      'Ver URL',
      {
        duration: 5000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      }
    );

    // Si el usuario hace clic en "Ver URL", mostrar el enlace en consola y alert
    snackBarRef.onAction().subscribe(() => {
      const message = `Enlace de inscripción para "${evento.nombre}":\n\n${url}\n\nComparte este enlace con los participantes para que puedan inscribirse al evento.`;
      alert(message);
    });
  }

  verParticipantes(evento: any) {
    const dialogRef = this._matDialog.open(ParticipantesListadoComponent, {
      width: '95vw',
      maxWidth: '1400px',
      data: {evento},
      disableClose: false,
      panelClass: 'custom-dialog-container'
    });
  }
}
