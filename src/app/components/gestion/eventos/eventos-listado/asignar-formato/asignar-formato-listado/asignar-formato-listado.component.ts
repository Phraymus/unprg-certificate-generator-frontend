import {Component, Inject, inject} from '@angular/core';
import {MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle} from "@angular/material/card";
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from "@angular/material/dialog";
import {MatIcon} from "@angular/material/icon";
import {TbEvento, TbEventoFormatoCertificado} from "~shared/interfaces";
import {MatButton} from "@angular/material/button";
import {AgGridAngularCustomComponent} from "~shared/components/ag-grid-angular-custom/ag-grid-angular-custom.component";
import {ColDef} from "ag-grid-community";
import {MenuOption} from "~shared/classes/ActionButtonsComponent";
import {
  AsignarFormatoRegistroComponent
} from "app/components/gestion/eventos/eventos-listado/asignar-formato/asignar-formato-registro/asignar-formato-registro.component";
import {TbEventoFormatoCertificadoService} from "app/services";
import {ToastUtilService} from "~shared/components/toast-util/toast-util.service";
import {MessageUtilService} from "~shared/components/message-util/message-util.service";

interface DialogData {
  tbEvento: TbEvento;
}

@Component({
  selector: 'app-asignar-formato-listado',
  imports: [
    MatCard,
    MatCardContent,
    MatCardFooter,
    MatCardHeader,
    MatCardTitle,
    MatIcon,
    MatButton,
    AgGridAngularCustomComponent
  ],
  templateUrl: './asignar-formato-listado.component.html',
  styleUrl: './asignar-formato-listado.component.scss'
})
export class AsignarFormatoListadoComponent {

  private readonly _dialogRef: MatDialogRef<AsignarFormatoListadoComponent> = inject(MatDialogRef<AsignarFormatoListadoComponent>);
  private readonly _matDialog: MatDialog = inject(MatDialog);
  private readonly _tbEventoFormatoCertificadoService: TbEventoFormatoCertificadoService = inject(TbEventoFormatoCertificadoService);
  private readonly _toastUtilService = inject(ToastUtilService);
  private readonly _messageUtilService = inject(MessageUtilService);

  tbEvento: TbEvento;
  menuOptions: MenuOption[] = [];
  rowData: TbEventoFormatoCertificado[];
  colDefs: ColDef[] = [
    {field: "tbFormatoCertificado.nombreFormato", headerName: "Nombre del Formato", flex: 1, minWidth: 700},
    {field: "tbTipoParticipante.nombre", headerName: "Tipo de participante", flex: 1, minWidth: 200},
    // {
    //   field: "tbFormatoCertificado.rutaFormato",
    //   headerName: "Archivo",
    //   width: 150,
    //   cellRenderer: (params: any) => {
    //     if (params.value) {
    //       const fileName = params.value.split('/').pop() || 'Archivo';
    //       return `<span class="file-link" title="${params.value}">${fileName}</span>`;
    //     }
    //     return '<span class="no-file">Sin archivo</span>';
    //   }
    // },
  ]

  constructor(@Inject(MAT_DIALOG_DATA) public data: DialogData) {
    this.tbEvento = data.tbEvento;
    this.loadTbEventoFormatoCertificados();
  }

  loadTbEventoFormatoCertificados() {
    this._tbEventoFormatoCertificadoService.findByEventoId(this.tbEvento.id).subscribe(res => {
      this.rowData = res;
    })
  }

  onCancel() {
    this._dialogRef.close({success: false});
  }

  onAdd() {
    const data = {
      action: 'Registrar' as const,
      evento: this.tbEvento as TbEvento
    };

    const dialogRef = this._matDialog.open(AsignarFormatoRegistroComponent, {
      width: '800px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success && result?.data) {
        this.loadTbEventoFormatoCertificados();
      }
    });
  }

  onDelete($event: any) {
    this._messageUtilService.confirm('Confirmar eliminación', '¿Está seguro de que desea eliminar esta asignación?').subscribe(confirmed => {
      if (confirmed) {
        this._tbEventoFormatoCertificadoService.delete($event).subscribe(res => {
          this._toastUtilService.success('Asignación eliminada correctamente');
          this.loadTbEventoFormatoCertificados();
        })
      }
    });
  }
}
