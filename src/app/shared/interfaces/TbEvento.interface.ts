import {TbUsuario} from "~interfaces/TbUsuario.interface";

export interface TbEvento {
  id?: number;
  codigo?: string;
  nombre?: string;
  fechaInicio?: string; // LocalDate se mapea a string en formato ISO
  fechaFin?: string;    // LocalDate se mapea a string en formato ISO
  ctrlGrupos?: string;
  maxParticipantes?: number;
  estado?: string;
  ctrlComprobante?: string;
  observaciones?: string;
  tbUsuario?: TbUsuario;
  contenidoCertificado?: string;
  tituloCertificado?: string;
  fechaCertificado?: string; // LocalDate se mapea a string en formato ISO
  numeroLibro?: number;
  prefijoGrupo?: string;
  tipoNumeracionGrupo?: string;
}
