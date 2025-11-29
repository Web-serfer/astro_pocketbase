// frontend/src/pages/api/check-auth.ts
import { authService } from '../../lib/authService';

export async function GET({ request }: { request: Request }) {
  console.log('API Check-Auth: получение запроса');
  console.log('API Check-Auth: заголовки запроса', [...request.headers.entries()]);

  try {
    // Создаем клиент PocketBase для текущего запроса
    const pb = authService.createClientFromRequest(request);

    // Проверяем и обновляем сессию
    const user = await authService.validateAndRefreshSession(pb);

    if (user) {
      // Возвращаем информацию о пользователе, если аутентифицирован
      const response = new Response(
        JSON.stringify({
          authenticated: true,
          user: user
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      // Добавляем заголовки с обновленными куки
      const authHeaders = authService.createAuthHeaders(pb);
      authHeaders.forEach((value, key) => {
        response.headers.set(key, value);
      });

      return response;
    } else {
      console.log('API Check-Auth: пользователь не аутентифицирован');
      return new Response(
        JSON.stringify({
          authenticated: false
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  } catch (error) {
    console.error('Ошибка при проверке аутентификации:', error);
    return new Response(
      JSON.stringify({
        authenticated: false,
        error: 'Ошибка проверки аутентификации'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}