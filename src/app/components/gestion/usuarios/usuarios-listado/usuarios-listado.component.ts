import { Component, inject, OnInit } from '@angular/core';
import { AgGridAngularCustomComponent } from "~shared/components/ag-grid-angular-custom/ag-grid-angular-custom.component";
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from "@angular/material/card";
import { ColDef } from "ag-grid-community";
import { TbUsuarioService } from "app/services";
import { TbUsuario } from "~shared/interfaces";
import { MatDialog } from "@angular/material/dialog";
import { UsuariosRegistroComponent } from "app/components/gestion/usuarios/usuarios-registro/usuarios-registro.component";
import { MatSnackBar } from '@angular/material/snack-bar';
import {EstadoGenericoEnum, stringAEnumGenerico, valueAStringEnumGenerico} from "~shared/enums/EstadoGenericoEnum";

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
  private _tbUsuarioService: TbUsuarioService = inject(TbUsuarioService);
  private _matDialog: MatDialog = inject(MatDialog);
  private _snackBar: MatSnackBar = inject(MatSnackBar);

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
        console.error('Error al cargar usuarios:', error);
        this.showMessage('Error al cargar los usuarios', 'error');
      }
    });
  }

  // Eventos del grid
  onGridReady(event: any) {
    console.log('Grid listo:', event);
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
          this.showMessage('Usuario creado exitosamente', 'success');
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
          this.showMessage('Usuario actualizado exitosamente', 'success');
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

    if (confirm(confirmMessage)) {
      this._tbUsuarioService.delete(rowData).subscribe({
        next: (response) => {
          this.showMessage('Usuario eliminado exitosamente', 'success');
          this.loadUsuarios(); // Recargar la lista
        },
        error: (error) => {
          console.error('Error al eliminar usuario:', error);
          this.showMessage('Error al eliminar el usuario', 'error');
        }
      });
    }
  }

  // Métodos auxiliares
  private showMessage(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    const config = {
      duration: 3000,
      horizontalPosition: 'end' as const,
      verticalPosition: 'top' as const,
      panelClass: [`snackbar-${type}`]
    };

    this._snackBar.open(message, 'Cerrar', config);
  }
}
