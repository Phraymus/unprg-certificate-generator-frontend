import {Component, inject, OnInit} from '@angular/core';
import {AgGridAngularCustomComponent} from "~shared/components/ag-grid-angular-custom/ag-grid-angular-custom.component";
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from "@angular/material/card";
import {ColDef} from "ag-grid-community";
import {TbFormatoCertificadoFirmaService, TbFormatoCertificadoService} from "app/services";
import {TbFormatoCertificado} from "~shared/interfaces";
import {MatDialog} from "@angular/material/dialog";
import {MatSnackBar} from '@angular/material/snack-bar';
import {FormatosRegistroComponent} from "app/components/gestion/formatos/formatos-registro/formatos-registro.component";
import {MenuOption} from "~shared/classes/ActionButtonsComponent";
import {
  AsignarFirmasComponent
} from "app/components/gestion/formatos/formatos-listado/asignar-firmas/asignar-firmas.component";
import {MatButton} from "@angular/material/button";
// ✅ IMPORTAR EL NUEVO COMPONENTE DEL MODAL
import {DiccionarioDatosModalComponent} from "./diccionario-datos-modal/diccionario-datos-modal.component";
import {ToastUtilService} from "~shared/components/toast-util/toast-util.service";
import {MessageUtilService} from "~shared/components/message-util/message-util.service";

@Component({
  selector: 'app-formato-listado',
  imports: [
    AgGridAngularCustomComponent,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardTitle,
    MatButton,
  ],
  templateUrl: './formatos-listado.component.html',
  styleUrl: './formatos-listado.component.scss'
})
export class FormatosListadoComponent implements OnInit {
  private readonly _tbFormatoCertificadoService: TbFormatoCertificadoService = inject(TbFormatoCertificadoService);
  private readonly _tbFormatoCertificadoFirmaService: TbFormatoCertificadoFirmaService = inject(TbFormatoCertificadoFirmaService);
  private readonly _matDialog: MatDialog = inject(MatDialog);
  private readonly _snackBar: MatSnackBar = inject(MatSnackBar);
  private readonly _toastUtilService = inject(ToastUtilService);
  private readonly _messageUtilService = inject(MessageUtilService);

  rowData: TbFormatoCertificado[] = [];

  colDefs: ColDef[] = [
    {field: "codigo", headerName: "Código", width: 100, minWidth: 100},
    {field: "nombreFormato", headerName: "Nombre del Formato", flex: 1, minWidth: 700},
    {
      field: "rutaFormato",
      headerName: "Archivo",
      width: 150,
      cellRenderer: (params: any) => {
        if (params.value) {
          const fileName = params.value.split('/').pop() || 'Archivo';
          return `<span class="file-link" title="${params.value}">${fileName}</span>`;
        }
        return '<span class="no-file">Sin archivo</span>';
      }
    }
  ];

  menuOptions: MenuOption[] = [
    {
      label: 'Asignar firmas',
      icon: 'edit',
      action: "asignSignatures",
      color: '#FFAE1F'
    },
    {label: 'Descargar formato',color: '#388E3C', icon: 'download', action: "downloadTemplate"},
  ];

  ngOnInit(): void {
    this.loadFormatos();
  }

  private loadFormatos(): void {
    this._tbFormatoCertificadoService.findAll().subscribe({
      next: (res) => {
        this.rowData = res;
      },
      error: (error) => {
        this._toastUtilService.error('Error al cargar los formatos');
      }
    });
  }

  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Eventos del grid
  onGridReady(event: any) {
    console.log('Grid listo:', event);
  }

  // Eventos de los botones
  onAdd() {
    const data = {
      action: 'Registrar' as const,
      title: 'Registrar Formato de Certificado',
      formato: {} as TbFormatoCertificado
    };

    const dialogRef = this._matDialog.open(FormatosRegistroComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        if (result.action === 'create') {
          this._toastUtilService.success('Formato creado exitosamente');
          this.loadFormatos();
        }
      }
    });
  }

  onEdit(rowData: TbFormatoCertificado) {
    console.log('Editando formato:', rowData);

    const data = {
      action: 'Editar' as const,
      title: 'Editar Formato de Certificado',
      formato: rowData
    };

    const dialogRef = this._matDialog.open(FormatosRegistroComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        if (result.action === 'update') {
          this._toastUtilService.success('Formato actualizado exitosamente');
          this.loadFormatos();
        }
      }
    });
  }

  onView(rowData: TbFormatoCertificado) {
    console.log('Viendo detalles:', rowData);

    const data = {
      action: 'Ver' as const,
      title: 'Detalles del Formato',
      formato: rowData,
      readOnly: true
    };

    this._matDialog.open(FormatosRegistroComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data
    });
  }

  onDownload(rowData: TbFormatoCertificado) {
    if (!rowData.id) {
      this._toastUtilService.error('No se puede descargar: ID no válido');
      return;
    }

    if (!rowData.rutaFormato) {
      this._toastUtilService.warning('No hay archivo asociado a este formato');
      return;
    }

    this._tbFormatoCertificadoService.downloadFile(rowData.id).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;

        const fileName = rowData.rutaFormato?.split('/').pop() || `formato_${rowData.codigo}.docx`;
        link.download = fileName;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        this._toastUtilService.success('Archivo descargado exitosamente');
      },
      error: (error) => {
        this._toastUtilService.error('Error al descargar el archivo');
      }
    });
  }

  onDelete(rowData: TbFormatoCertificado) {
    const confirmMessage = `¿Estás seguro de eliminar el formato "${rowData.nombreFormato}" (${rowData.codigo})?\n\nEsta acción también eliminará el archivo asociado.`;

    this._messageUtilService.confirm('Confirmar eliminación', confirmMessage).subscribe(confirmed => {
      if (confirmed) {
        this._tbFormatoCertificadoService.delete(rowData).subscribe({
          next: (response) => {
            this._toastUtilService.success('Formato eliminado exitosamente');
            this.loadFormatos();
          },
          error: (error) => {
            this._toastUtilService.error('Error al eliminar el formato');
          }
        });
      }
    });

  }

  onMenuAction($event: { action: string; data: any }) {
    switch ($event.action) {
      case 'downloadTemplate':
        this.onDownload($event.data);
        break;
      case 'asignSignatures':
        this.asignarFirmas($event.data);
        break;
      default:
        console.warn('Acción de menú no reconocida:', $event.action);
    }
  }

  asignarFirmas(tbFormatoCertificado: TbFormatoCertificado) {
    this._toastUtilService.info('Cargando firmas asignadas...');

    this._tbFormatoCertificadoFirmaService
      .findAllByIdFormatoCertificado(tbFormatoCertificado.id!)
      .subscribe({
        next: (firmasAsignadas) => {

          const firmaIdsAsignadas = firmasAsignadas.map(a => a.tbFirma?.id).filter(id => id !== undefined) as number[];

          const dialogRef = this._matDialog.open(AsignarFirmasComponent, {
            width: '90vw',
            maxWidth: '1200px',
            maxHeight: '90vh',
            data: {
              tbFormatoCertificado: tbFormatoCertificado,
              firmaIdsYaAsignadas: firmaIdsAsignadas,
              firmasYaAsignadas: firmasAsignadas
            },
            disableClose: true,
            panelClass: 'custom-dialog-container'
          });

          dialogRef.afterClosed().subscribe(result => {
            if (result?.success) {
              const count = result.count || 0;
              this._toastUtilService.success(`${count} firma(s) asignada(s) al formato exitosamente`);
            }
          });
        },
        error: (error) => {
          console.error('Error al cargar firmas asignadas:', error);

          const dialogRef = this._matDialog.open(AsignarFirmasComponent, {
            width: '90vw',
            maxWidth: '1200px',
            maxHeight: '90vh',
            data: {
              evento: tbFormatoCertificado,
              firmaIdsYaAsignadas: []
            },
            disableClose: true,
            panelClass: 'custom-dialog-container'
          });

          dialogRef.afterClosed().subscribe(result => {
            if (result?.success) {
              const count = result.count || 0;
              this._toastUtilService.success(`${count} firma(s) asignada(s) al formato exitosamente`);
            }
          });
        }
      });
  }

  loadDiccionarioDatos(ctx: any) {
    const dialogRef = this._matDialog.open(DiccionarioDatosModalComponent, {
      width: '95vw',
      maxWidth: '1400px',
      height: '90vh',
      maxHeight: '900px',
      data: {
        formato: ctx
      },
      panelClass: 'diccionario-modal-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Modal de diccionario cerrado:', result);
      }
    });
  }
}
