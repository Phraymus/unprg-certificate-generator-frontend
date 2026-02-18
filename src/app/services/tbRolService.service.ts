import {Injectable} from "@angular/core";
import {GenericCrudService} from "~shared/classes/GenericCrud.service";
import {TbRol} from "~shared/interfaces";
import {HttpClient} from "@angular/common/http";
import {environment} from "~environments/environment";

const url = `${environment.HOST_UNPRG_CERTIFICATE_BACKEND}/tbroles`;
@Injectable({
  providedIn: 'root'
})
export class TbRolService extends GenericCrudService<TbRol>{
  constructor(private _http: HttpClient) {
    super(url, _http);
  }
}
