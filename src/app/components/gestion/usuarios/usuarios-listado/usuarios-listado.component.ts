import { Component, inject, OnInit } from '@angular/core';
import { AgGridAngularCustomComponent } from "~shared/components/ag-grid-angular-custom/ag-grid-angular-custom.component";
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from "@angular/material/card";
import { ColDef } from "ag-grid-community";
import { TbUsuarioService } from "app/services";
import { TbUsuario } from "~shared/interfaces";
import { MatDialog } from "@angular/material/dialog";
import { UsuariosRegistroComponent } from "app/components/gestion/usuarios/usuarios-registro/usuarios-registro.component";
import {EstadoGenericoEnum, stringAEnumGenerico, valueAStringEnumGenerico} from "~shared/enums/EstadoGenericoEnum";
import {ToastUtilService} from "~shared/components/toast-util/toast-util.service";
import {MessageUtilService} from "~shared/components/message-util/message-util.service";

@Component({
  selector: 'app-usuarios-listado',
  imports: [
    AgGridAngularCustomComponent,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardTitle
  ],
  templateUrl: './usuarios-listado.component.html',
  styleUrl: './usuarios-listado.component.scss'
})
export class UsuariosListadoComponent implements OnInit {
  private readonly _tbUsuarioService: TbUsuarioService = inject(TbUsuarioService);
  private readonly _matDialog: MatDialog = inject(MatDialog);
  private readonly _toastUtilService = inject(ToastUtilService);
  private readonly _messageUtilService = inject(MessageUtilService);

  rowData: TbUsuario[] = [];

  colDefs: ColDef[] = [
    { field: "usuario", headerName: "Usuario", pinned: 'left'},
    { field: "tbPersona.nombres", headerName: "Nombres" },
    {
      field: "apellidos",
      headerName: "Apellidos",
      valueGetter: (params) => {
        const paterno = params.data?.tbPersona?.apellidoPaterno || '';
        const materno = params.data?.tbPersona?.apellidoMaterno || '';
        return `${paterno} ${materno}`.trim();
      }
    },
    { field: "tbPersona.dni", headerName: "DNI" },
    { field: "tbPersona.email", headerName: "Email" },
    { field: "tbPersona.telefono", headerName: "Teléfono" },
    {
      field: "estado",
      headerName: "Estado",
      cellRenderer: (params: any) => {
        const estado = stringAEnumGenerico(valueAStringEnumGenerico(params.value));
        const colorClass = estado === EstadoGenericoEnum.Activo ? 'text-success' :'text-danger';
        return `<span class="${colorClass} fw-bold">${valueAStringEnumGenerico(params.value)}</span>`;
      },
    },
    { field: "tbRol.nombre", headerName: "Rol", pinned: 'left' }
  ];

  ngOnInit(): void {
    this.loadUsuarios();
  }

  private loadUsuarios(): void {
    this._tbUsuarioService.findAll().subscribe({
      next: (res) => {
        this.rowData = res;
      },
      error: (error) => {
        this._toastUtilService.error('Error al cargar los usuarios');
      }
    });
  }

  // Eventos de los botones
  onAdd() {
    const data = {
      action: 'Registrar' as const,
      title: 'Registrar Usuario',
      usuario: {} as TbUsuario
    };

    const dialogRef = this._matDialog.open(UsuariosRegistroComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true // Evitar cerrar con ESC o click fuera
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        if (result.action === 'create') {
          this._toastUtilService.success('Usuario creado exitosamente');
          this.loadUsuarios(); // Recargar la lista
        }
      }
    });
  }

  onEdit(rowData: TbUsuario) {
    const data = {
      action: 'Editar' as const,
      title: 'Editar Usuario',
      usuario: rowData
    };

    const dialogRef = this._matDialog.open(UsuariosRegistroComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        if (result.action === 'update') {
          this._toastUtilService.success('Usuario actualizado exitosamente');
          this.loadUsuarios(); // Recargar la lista
        }
      }
    });
  }

  onView(rowData: TbUsuario) {
    const data = {
      action: 'Ver' as const,
      title: 'Detalles del Usuario',
      usuario: rowData,
      readOnly: true
    };

    this._matDialog.open(UsuariosRegistroComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data
    });
  }

  onDelete(rowData: TbUsuario) {
    const nombreCompleto = `${rowData.tbPersona?.nombres || ''} ${rowData.tbPersona?.apellidoPaterno || ''}`.trim();
    const confirmMessage = `¿Estás seguro de eliminar al usuario "${rowData.usuario}" (${nombreCompleto})?`;

    this._messageUtilService.confirm('Confirmar eliminación', confirmMessage).subscribe(confirmed => {
      if (confirmed) {
        this._tbUsuarioService.delete(rowData).subscribe({
          next: (response) => {
            this._toastUtilService.success('Usuario eliminado exitosamente');
            this.loadUsuarios(); // Recargar la lista
          },
          error: (error) => {
            this._toastUtilService.error('Error al eliminar el usuario');
          }
        });
      }
    });
  }
}
