// frontend/src/pages/api/me.ts
import { createClient } from '../../lib/pocketbase';

export async function GET({ request }: { request: Request }) {
  try {
    // Создаем клиент PocketBase для текущего запроса
    const pb = createClient({ request });
    
    // Проверяем, валиден ли токен (обновляем, если нужно)
    if (pb.authStore.isValid) {
      await pb.collection('users').authRefresh();
    }
    
    // Возвращаем информацию о пользователе, если аутентифицирован
    if (pb.authStore.isValid && pb.authStore.model) {
      return new Response(
        JSON.stringify({
          success: true,
          user: pb.authStore.model
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    } else {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Пользователь не аутентифицирован'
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
        success: false,
        message: 'Ошибка при проверке аутентификации'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}