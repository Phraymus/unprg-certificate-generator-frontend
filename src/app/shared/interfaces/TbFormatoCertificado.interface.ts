export interface TbFormatoCertificado {
  id?: number;
  codigo?: string;
  nombreFormato?: string;
  rutaFormato?: string;
  observaciones?: string;
  // Propiedades adicionales para el frontend
  archivo?: File;
  fechaCreacion?: string;
  tamanoArchivo?: number;
}
