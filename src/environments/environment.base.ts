export const environmentBase = {
  HOST_UNPRG_CERTIFICATE_BACKEND: 'http://phraymus.es:8080/unprgcertificate/api',
};

export function mergeEnviroments<T>(envBase: T, newEnviroment: Partial<T>): T {
	return {
		...envBase,
		...newEnviroment,
	};
}
