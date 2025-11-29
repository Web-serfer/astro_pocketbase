
import { authService } from './authService';

export const createClient = (context) => {
  return authService.createClientFromRequest(context.request);
};