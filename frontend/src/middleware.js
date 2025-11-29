import { authService } from "./lib/authService";

export async function onRequest(context, next) {
    console.log('Middleware: обработка запроса', context.request.url);
    console.log('Middleware: заголовки запроса', [...context.request.headers.entries()]);

    // Проверяем, есть ли куки в запросе
    const cookies = context.request.headers.get('cookie');
    console.log('Middleware: куки в запросе', cookies);

    // 1. Инициализируем PocketBase для текущего запроса
    const pb = authService.createClientFromRequest(context.request);
    console.log('Middleware: состояние authStore после загрузки из куки', pb.authStore.isValid, pb.authStore.token, pb.authStore.model?.id);
    context.locals.pb = pb;

    // 2. Проверяем и обновляем сессию
    const user = await authService.validateAndRefreshSession(pb);

    // 3. Сохраняем информацию о пользователе в locals (доступно в .astro файлах)
    if (user) {
        console.log('Middleware: пользователь авторизован', user.id);
        context.locals.user = user;
    } else {
        console.log('Middleware: пользователь не авторизован');
        context.locals.user = undefined;
    }

    // 4. Выполняем запрос страницы
    const response = await next();

    // 5. Возвращаем ответ с обновленными куками
    const newResponse = new Response(response.body, response);

    // Проверяем, были ли уже установлены куки в ответе
    const existingAuthCookies = [...newResponse.headers.entries()].filter(([key]) => key.toLowerCase() === 'set-cookie').filter(([key, value]) => value.includes('pb_auth='));
    console.log('Middleware: существующие pb_auth куки в ответе', existingAuthCookies);

    if (existingAuthCookies.length === 0) {
        // Только если в ответе нет уже установленных аутентификационных куки, добавляем свои
        console.log('Middleware: добавляем аутентификационные куки, так как их нет в ответе');

        // Добавляем заголовки с обновленными куки
        const authHeaders = authService.createAuthHeaders(pb);
        authHeaders.forEach((value, key) => {
            newResponse.headers.append(key, value);
        });
    } else {
        console.log('Middleware: не добавляем аутентификационные куки, так как они уже установлены в ответе');
    }

    // Проверяем, какие куки были добавлены
    console.log('Middleware: все куки в итоговом ответе', [...newResponse.headers.entries()].filter(([key]) => key.toLowerCase() === 'set-cookie'));

    return newResponse;
}