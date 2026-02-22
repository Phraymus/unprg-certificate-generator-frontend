import {Injectable} from "@angular/core";
import {GenericCrudService} from "~shared/classes/GenericCrud.service";
import {ApiResponse, TbEvento} from "~shared/interfaces";
import {HttpClient} from "@angular/common/http";
import {environment} from "~environments/environment";
import {Observable} from "rxjs";
import {map} from "rxjs/operators";

const url = `${environment.HOST_UNPRG_CERTIFICATE_BACKEND}/tbeventos`;
@Injectable({
  providedIn: 'root'
})
export class TbEventoService extends GenericCrudService<TbEvento>{
  constructor(private _http: HttpClient) {
    super(url, _http);
  }

  updateEstado(idEvento: number, estado: string ): Observable<any> {
    return this.http.put<ApiResponse>(`${this.url}/updateEstado/${idEvento}/${estado}`, null).pipe(map((res) => res.data));
  }
}
