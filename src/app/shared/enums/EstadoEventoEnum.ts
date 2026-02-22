export enum EstadoEventoEnum {
  Programado = '1',
  EnCurso = '2',
  Finalizado = '3',
  Cancelado = '4'
}

export function stringAEnumEvento(estado: string): EstadoEventoEnum | undefined {
  return EstadoEventoEnum[estado as keyof typeof EstadoEventoEnum]; // Accedemos al enum usando el string
}

export function valueAStringEvento(value: string): string | undefined {
  const entry = Object.entries(EstadoEventoEnum).find(([key, val]) => val === value);
  return entry ? entry[0] : undefined;
}
