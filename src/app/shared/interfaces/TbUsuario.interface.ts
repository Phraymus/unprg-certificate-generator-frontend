import {TbPersona} from './TbPersona.interface';
import {TbRol} from "~interfaces/TbRol.interface";

export interface TbUsuario {
  id?: number;
  usuario?: string;
  clave?: string;
  estado?: string;
  tbPersona?: TbPersona;
  tbRol?: TbRol;
}
