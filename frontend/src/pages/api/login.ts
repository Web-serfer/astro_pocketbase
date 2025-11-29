// frontend/src/pages/api/login.ts
import { createClient } from '../../lib/pocketbase';

export async function POST({ request }: { request: Request }) {
  try {
    // Получаем JSON-данные из тела запроса
    const requestData = await request.json();
    console.log('Полученные данные login:', requestData);

    const { email, password } = requestData;
    if (!email || !password) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Отсутствуют обязательные поля: email или password'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Создаем клиент PocketBase для текущего запроса
    const pb = createClient({ request });
    
    // Аутентифицируем пользователя по email и паролю
    const authData = await pb.collection('users').authWithPassword(email, password);

    // Возвращаем успешный ответ с куки
    const response = new Response(
      JSON.stringify({
        success: true,
        data: authData
      }),
      {
        status: 200,
        headers: { 
          'Content-Type': 'application/json',
          'set-cookie': pb.authStore.exportToCookie({ httpOnly: true, secure: false })
        }
      }
    );
    
    return response;
  } catch (error: any) {
    console.error('Ошибка входа:', error);
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Неверный email или пароль: ' + error.message
      }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}