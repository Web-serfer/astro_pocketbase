/// <reference path="../pb_data/types.d.ts" />

// Скрипт для тестирования отправки писем через внутреннюю почтовую систему PocketBase
onAfterInit(() => {
  console.log("PocketBase инициализирован, запускаем тест отправки письма...");

  try {
    // Создаем сообщение
    const message = new MailerMessage({
      from: {
        address: $app.settings().meta.senderAddress || "noreply@localhost",
        name: $app.settings().meta.senderName || "Local Test App"
      },
      to: [{
        address: "test@example.com",
        name: "Test User"
      }],
      subject: "Тестовое письмо от PocketBase",
      html: "<p>Это тестовое письмо для проверки SMTP настроек.</p>",
      text: "Это тестовое письмо для проверки SMTP настроек."
    });

    // Отправляем письмо
    $app.newMailClient().send(message);
    console.log("Тестовое письмо успешно отправлено!");
  } catch (e) {
    console.error("Ошибка при отправке тестового письма:", e.message);
  }
});