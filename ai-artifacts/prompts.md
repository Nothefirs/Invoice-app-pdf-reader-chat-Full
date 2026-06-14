AI Prompts & Logic Documentation
Цей документ описує інженерію промптів (Prompt Engineering) та архітектуру взаємодії з LLM, що використані у проєкті для забезпечення надійної екстракції даних та роботи AI-агента.

1. Модуль екстракції даних (OpenAiService)
   Використовується для автоматичного розпізнавання та структурування даних із завантажених рахунків (PDF або зображення).
   Системний промпт
   "You are a professional invoice data extractor. Extract all fields accurately according to the provided JSON schema."
   Технічна реалізація
   Structured Outputs: Ми використовуємо функцію OpenAI Structured Outputs (через zodResponseFormat).
   Чому обрано такий підхід: Промпт залишається максимально коротким і директивним, оскільки основну валідацію та структурування виконує JSON Schema. Це гарантує, що AI не "галюцинує" назвами полів і завжди повертає типи даних (числа, масиви), які очікує наша база даних.
2. AI Асистент (ChatService)
   Інтелектуальний агент, що працює в режимі реального часу, аналізує базу даних та виконує адміністративні дії.
   Системний промпт
   "You are a helpful Invoice Assistant. After calling a tool, use the returned data to answer the user question accurately."
   Логіка Multi-turn (Двокрокова обробка)
   Для виконання вимоги ТЗ "AI-асистент відповідає на питання про статуси/дані", реалізовано складний цикл обробки повідомлень:
   Крок 1 (Intent Recognition): AI аналізує запит користувача і вирішує, який інструмент (Tool) викликати.
   Виконання на бекенді: NestJS виконує реальний код (наприклад, звернення до репозиторію через invoicesService).
   Крок 2 (Data Analysis): Результат виконання (сирий JSON із бази) відправляється назад в OpenAI з роллю tool.
   Фінальна відповідь: AI бачить і початкове питання, і отримані дані, формуючи природну відповідь (наприклад: "Так, я знайшов 3 рахунки, загальна сума яких становить 1200$").
   Опис інструментів (Tool Definitions)
   Кожна функція має чіткий опис, що дозволяє моделі GPT-4o-mini точно обирати потрібний інструмент:
   Інструмент Опис для AI Призначення
   list_invoices "Get all invoices with their current statuses" Загальний огляд системи
   get_invoice_details "Get full information about a specific invoice by its UUID" Глибокий аналіз конкретного документа
   search_invoices "Search for invoices by vendor name or keyword" Фільтрація та пошук
   get_system_summary "Get financial summary and system statistics" Швидкі фінансові звіти
   retry_invoice "Restart processing for a specific failed invoice" Виконання дії (Retry)
   retry_all_failed_invoices "Restart processing for ALL invoices that have FAILED status" Масова дія
   Чому це важливо для проєкту
   Decisive Agent: Асистент не просто надає інформацію, а є активним учасником системи, здатним виправляти помилки (через retry).
   Context Awareness: Завдяки Multi-turn логіці, AI розуміє контекст даних і може відповідати на складні аналітичні запитання користувача.
   Reliability: Поєднання суворої типізації на бекенді та гнучкості LLM дозволяє створити відмовостійку систему обробки документів.
