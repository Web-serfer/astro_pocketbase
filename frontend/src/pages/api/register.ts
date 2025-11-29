// frontend/src/pages/api/register.ts
import { createClient } from '../../lib/pocketbase';

export async function POST({ request }: { request: Request }) {
  try {
    // Получаем тело запроса как текст
    const body = await request.text();
    console.log('Тело запроса как текст:', body);

    // Проверяем, что тело не пустое
    if (!body) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Пустое тело запроса'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Парсим JSON
    let requestData;
    try {
      requestData = JSON.parse(body);
    } catch (e) {
      console.error('Ошибка парсинга JSON:', e);
      console.error('Тело запроса:', body);
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Неверный формат JSON'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('Полученные данные после парсинга:', requestData);
    const { name, email, password, passwordConfirm } = requestData;

    // Проверяем обязательные поля
    if (!name || !email || !password || !passwordConfirm) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Отсутствуют обязательные поля'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Создаем клиент PocketBase для текущего запроса
    const pb = createClient({ request });
    
    // Создаем нового пользователя
    const userData = await pb.collection('users').create({
      name,
      email,
      password,
      passwordConfirm,
    });

    // После создания, сразу аутентифицируем пользователя
    const authData = await pb.collection('users').authWithPassword(email, password);

    // Возвращаем успешный ответ с куки
    return new Response(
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
  } catch (error: any) {
    console.error('Ошибка регистрации:', error);
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Ошибка при регистрации: ' + error.message
      }),
      {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}