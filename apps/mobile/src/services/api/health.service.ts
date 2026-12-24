import { requestData } from '../http/httpClient';

export interface HealthData {
  service?: string;
  mission?: string;
  status?: string;
  database?: string;
  timestamp?: string;
}

export const HealthService = {
  checkHealth(): Promise<HealthData> {
    return requestData<HealthData>({
      url: '/health',
      method: 'GET',
      skipAuth: true,
    });
  },
};
