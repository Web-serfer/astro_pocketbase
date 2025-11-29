import PocketBase from 'pocketbase';

/**
 * Сервис аутентификации для работы с PocketBase
 */
export class AuthService {
  constructor() {
    this.baseUrl = process.env.POCKETBASE_URL || 'http://127.0.0.1:8090';
  }

  /**
   * Создает клиент PocketBase с загруженным состоянием аутентификации из куки
   * @param {Request} request - HTTP-запрос
   * @returns {PocketBase} Экземпляр PocketBase с загруженным состоянием аутентификации
   */
  createClientFromRequest(request) {
    const pb = new PocketBase(this.baseUrl);

    // Загружаем состояние авторизации из куки запроса
    if (request.headers.has('cookie')) {
      const cookies = request.headers.get('cookie');
      console.log('AuthService: загружаем куки в PocketBase:', cookies);
      pb.authStore.loadFromCookie(cookies);
    }

    console.log('AuthService: состояние аутентификации после загрузки:', pb.authStore.isValid, pb.authStore.model?.id);

    return pb;
  }

  /**
   * Проверяет и обновляет сессию пользователя
   * @param {PocketBase} pb - Экземпляр PocketBase
   * @returns {Object|null} Данные пользователя, если сессия действительна, иначе null
   */
  async validateAndRefreshSession(pb) {
    try {
      // Проверяем, валиден ли токен (обновляем, если нужно)
      if (pb.authStore.isValid) {
        console.log('AuthService: токен действителен, обновляем');
        await pb.collection('users').authRefresh();
        return pb.authStore.model;
      } else {
        console.log('AuthService: токен недействителен');
        return null;
      }
    } catch (error) {
      console.log('AuthService: ошибка обновления токена', error);
      pb.authStore.clear();
      return null;
    }
  }

  /**
   * Создает заголовки ответа с обновленными куки для аутентификации
   * @param {PocketBase} pb - Экземпляр PocketBase
   * @returns {Headers} Заголовки ответа с куки
   */
  createAuthHeaders(pb) {
    const headers = new Headers();

    console.log('AuthService: состояние authStore перед экспортом куки', pb.authStore.isValid, pb.authStore.token, pb.authStore.model?.id);

    const cookieHeader = pb.authStore.exportToCookie({
      httpOnly: true,
      secure: false, // В разработке может быть false
      sameSite: 'lax',
      path: '/'
    });

    console.log('AuthService: экспортированные куки', cookieHeader);

    if (cookieHeader) {
      console.log('AuthService: устанавливаем аутентификационные куки', cookieHeader);
      headers.append('set-cookie', cookieHeader);
    }

    return headers;
  }
}

// Singleton экземпляр сервиса
export const authService = new AuthService();