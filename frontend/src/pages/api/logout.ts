// frontend/src/pages/api/logout.ts
import { authService } from '../../lib/authService';

export async function POST({ request }: { request: Request }) {
  console.log('API Logout: получение запроса');
  console.log('API Logout: заголовки запроса', [...request.headers.entries()]);

  try {
    // Создаем клиент PocketBase для текущего запроса
    const pb = authService.createClientFromRequest(request);

    console.log('API Logout: состояние аутентификации до очистки', pb.authStore.isValid, pb.authStore.model?.id);

    // Очищаем аутентификацию
    pb.authStore.clear();

    console.log('API Logout: состояние аутентификации после очистки', pb.authStore.isValid, pb.authStore.model?.id);

    // Возвращаем успешный результат с редиректом
    const response = new Response(
      JSON.stringify({
        success: true,
        message: 'Выход выполнен успешно'
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    // Добавляем заголовки с очищенными куки
    const authHeaders = authService.createAuthHeaders(pb);
    authHeaders.forEach((value, key) => {
      response.headers.set(key, value);
    });

    return response;
  } catch (error: any) {
    console.error('Ошибка при выходе:', error);
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Ошибка при выходе'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}