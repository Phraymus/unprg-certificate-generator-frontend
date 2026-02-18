export enum EstadoGenericoEnum {
  Activo = '1',
  Inactivo = '0',
}

export function stringAEnumGenerico(estado: string): EstadoGenericoEnum | undefined {
  return EstadoGenericoEnum[estado as keyof typeof EstadoGenericoEnum]; // Accedemos al enum usando el string
}

export function valueAStringEnumGenerico(value: string): string | undefined {
  const entry = Object.entries(EstadoGenericoEnum).find(([key, val]) => val === value);
  return entry ? entry[0] : undefined;
}
