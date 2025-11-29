// src/pages/api/profile.ts
import type { APIRoute } from 'astro';
import PocketBase from 'pocketbase';

export const POST: APIRoute = async ({ request }) => {
    const PB_URL = import.meta.env.POCKETBASE_URL || 'http://127.0.0.1:8090';

    try {
        const formData = await request.formData();
        const action = formData.get('action');

        const pb = new PocketBase(PB_URL);
        // Важно: передаем куки из запроса, чтобы PB понял, кто делает запрос
        pb.authStore.loadFromCookie(request.headers.get('cookie') || '');

        if (!pb.authStore.isValid) {
            return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { status: 401 });
        }

        const userId = pb.authStore.model?.id;
        if (!userId) {
            return new Response(JSON.stringify({ success: false, error: 'User not found' }), { status: 404 });
        }

        // Логика обновления (Единая для всего)
        if (action === 'update-profile') {
            const updatedUser = await pb.collection('users').update(userId, formData);

            return new Response(JSON.stringify({
                success: true,
                message: 'Сохранено',
                avatar: updatedUser.avatar
            }), { status: 200 });
        }

        return new Response(JSON.stringify({ success: false, error: 'Invalid action' }), { status: 400 });

    } catch (e: any) {
        // Форматируем ошибку
        let errorMsg = e.message || "Ошибка сервера";
        if (e.data && e.data.data) {
            const details = Object.entries(e.data.data)
                .map(([key, val]: any) => `${key}: ${val.message}`)
                .join(', ');
            if (details) errorMsg += ` (${details})`;
        }
        return new Response(JSON.stringify({ success: false, error: errorMsg }), { status: 500 });
    }
}