// frontend/src/pages/api/reviews/index.ts
import { authService } from '../../../lib/authService';

export async function GET({ request }: { request: Request }) {
  try {
    // Создаем клиент PocketBase для текущего запроса
    const pb = authService.createClientFromRequest(request);

    // Проверяем аутентификацию
    const user = await authService.validateAndRefreshSession(pb);

    if (!user) {
      return new Response(
        JSON.stringify({
          error: 'Необходимо войти в систему для просмотра отзывов'
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Получаем отзывы из PocketBase
    let reviews;
    try {
      reviews = await pb.collection('reviews').getFullList({
        sort: '-created',
        expand: 'author'
      });
    } catch (error) {
      console.error('Ошибка при получении отзывов из PocketBase:', error);
      return new Response(
        JSON.stringify({
          error: 'Ошибка при получении отзывов из базы данных'
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Преобразуем отзывы в нужный формат
    const formattedReviews = reviews.map(review => ({
      id: review.id,
      title: review.title,
      content: review.content,
      rating: review.rating,
      author: review.expand?.author?.name || review.expand?.author?.email || 'Аноним',
      createdAt: review.created
    }));

    const response = new Response(
      JSON.stringify({ reviews: formattedReviews }),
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
  } catch (error: any) {
    console.error('Ошибка при получении отзывов:', error);
    return new Response(
      JSON.stringify({
        error: 'Ошибка при получении отзывов'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

export async function POST({ request }: { request: Request }) {
  try {
    // Создаем клиент PocketBase для текущего запроса
    const pb = authService.createClientFromRequest(request);

    // Проверяем аутентификацию
    const user = await authService.validateAndRefreshSession(pb);

    if (!user) {
      return new Response(
        JSON.stringify({
          error: 'Необходимо войти в систему для создания отзыва'
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Получаем данные отзыва из тела запроса
    const body = await request.json();
    const { title, content, rating } = body;

    // Валидация данных
    if (!title || !content || !rating || rating < 1 || rating > 5) {
      return new Response(
        JSON.stringify({
          error: 'Некорректные данные отзыва'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Создаем отзыв в PocketBase
    const newReview = await pb.collection('reviews').create({
      title,
      content,
      rating: parseInt(rating),
      author: user.id
    });

    // Форматируем ответ
    const formattedReview = {
      id: newReview.id,
      title: newReview.title,
      content: newReview.content,
      rating: newReview.rating,
      author: user.name || user.email,
      createdAt: newReview.created
    };

    const response = new Response(
      JSON.stringify({ review: formattedReview }),
      {
        status: 201,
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
  } catch (error: any) {
    console.error('Ошибка при создании отзыва:', error);
    return new Response(
      JSON.stringify({
        error: 'Ошибка при создании отзыва'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}