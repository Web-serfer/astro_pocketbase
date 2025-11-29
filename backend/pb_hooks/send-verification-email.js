/// <reference path="../pb_data/types.d.ts" />

// Хук для отправки письма подтверждения при создании пользователя
onRecordAfterCreateRequest((e) => {
  // Проверяем, что это создание пользователя в коллекции users
  if (e.record?.collectionName === 'users') {
    console.log('Создан новый пользователь:', e.record.id);
    
    // Проверяем, что у пользователя есть email
    if (e.record.email) {
      try {
        // Отправляем письмо подтверждения вручную
        $mails.sendRecordVerification(e.record, {
          // Используем наши настройки для письма
          "appUrl": $app.settings().meta.appUrl || "http://localhost:3000",
          "token": e.record.verification(),  // Получаем токен верификации
          "appName": $app.settings().meta.appName || "My App Name"
        });
        
        console.log('Письмо подтверждения отправлено для:', e.record.email);
      } catch (error) {
        console.error('Ошибка при отправке письма подтверждения:', error.message);
      }
    }
  }
});