/** Russian copy, keyed by the English source string. Missing keys fall back to English. Informal "ты", no gendered past tense. */
export const RU: Record<string, string> = {
  // common
  "Sign in": "Войти", "Sign out": "Выйти", "Email": "Почта", "Password": "Пароль", "Close": "Закрыть", "Cancel": "Отмена",
  "Back": "Назад", "Save": "Сохранить", "Clear": "Сбросить", "Copied": "Скопировано", "Something went wrong": "Что-то пошло не так",
  "Try again": "Попробовать снова", "You": "Ты", "Your person": "Твой человек", "your person": "твоего человека", "More": "Ещё", "Main": "Меню",
  "Couldn't save": "Не получилось сохранить", "Couldn't send": "Не получилось отправить",

  // landing
  "A little world": "Маленький мир", "for two": "на двоих",
  "Not another messenger. A small shared place where you can see each other, be silly together and feel close from far away":
    "Не очередной мессенджер. Маленькое общее место, где вы видите друг друга, дурачитесь вместе и чувствуете себя рядом даже издалека",
  "Start your world": "Создать свой мир", "I have an account": "У меня есть аккаунт",
  "Studying until 6": "Учусь до 18:00", "Playing Deadlock": "Играю в Deadlock",
  "See what they're up to": "Видно, чем занят твой человек",
  "Playing Deadlock, studying, fast asleep. Set by hand or picked up from their computer": "Играет в Deadlock, учится, крепко спит. Ставится вручную или подхватывается с компьютера",
  "Little gestures": "Маленькие жесты",
  "A hug or a wave that pops up on their screen, right when they need it": "Обнимашка или «привет», которые появляются у него на экране именно тогда, когда нужно",
  "A world that's yours": "Мир только ваш",
  "Letters, a shared canvas, a room to decorate and a pet that never guilt-trips you": "Письма, общий холст, комната, которую можно обустроить, и питомец, который никогда не обижается",

  // auth
  "Welcome back": "С возвращением", "Your little world missed you": "Твой маленький мир скучал", "New here?": "Впервые здесь?",
  "Create an account": "Создать аккаунт", "Forgot password?": "Забыли пароль?", "Couldn't sign you in": "Не получилось войти",
  "Make a little world": "Создай маленький мир", "It takes a minute. Then you invite your person": "Это займёт минуту. Потом пригласишь своего человека",
  "Already have an account?": "Уже есть аккаунт?", "Your name": "Твоё имя", "What should they call you?": "Как тебя называть?",
  "Username": "Юзернейм", "Letters, numbers and _": "Латинские буквы, цифры и _", "At least 8 characters": "Минимум 8 символов",
  "Create account": "Создать аккаунт", "Couldn't create your account": "Не получилось создать аккаунт",
  "Forgot your password?": "Забыли пароль?", "We'll send a link to reset it": "Пришлём ссылку для сброса", "Back to sign in": "Вернуться ко входу",
  "If an account exists for that email, a reset link is on its way. It works for one hour": "Если аккаунт с этой почтой есть, ссылка уже летит. Она действует один час",
  "Development mode, no email provider set up yet:": "Режим разработки, почта пока не подключена:", "open reset link": "открыть ссылку для сброса",
  "Send reset link": "Отправить ссылку",
  "Choose a new password": "Придумай новый пароль", "This reset link is incomplete. Request a new one": "Ссылка неполная. Запроси новую",
  "Passwords don't match": "Пароли не совпадают", "Couldn't reset your password": "Не получилось сменить пароль",
  "Your password is updated. You were signed out everywhere for safety": "Пароль обновлён. Для безопасности мы вышли из аккаунта на всех устройствах",
  "New password": "Новый пароль", "Repeat it": "Повтори его", "Save new password": "Сохранить пароль",

  // onboarding
  "Step 1 of 2": "Шаг 1 из 2", "Step 2 of 2": "Шаг 2 из 2", "Who are you,": "Кто ты,", "little one?": "малыш?",
  "This is you in your shared world. Your person will see it sleep when you sleep and put on headphones when you listen to music":
    "Это ты в вашем общем мире. Твой человек увидит, как он спит, когда спишь ты, и надевает наушники, когда ты слушаешь музыку",
  "Character": "Персонаж", "A little something": "Аксессуар", "None": "Без него", "Flower": "Цветок", "Heart pin": "Значок-сердечко", "Star": "Звёздочка",
  "Continue as {name}": "Продолжить: {name}", "Couldn't save your character": "Не получилось сохранить персонажа",
  "Capybara": "Капибара", "Bunny": "Зайка", "Bear": "Мишка", "Cat": "Котик", "Fox": "Лисичка", "Seal": "Тюлень", "Penguin": "Пингвин", "Dog": "Пёсик",
  "Unbothered. Carries a tiny orange": "Невозмутимая. Носит на голове мандаринку",
  "Soft ears, softer heart": "Мягкие ушки, ещё мягче сердце",
  "Big hugs, knitted scarf": "Большие обнимашки, вязаный шарф",
  "Naps in sunbeams, rings a bell": "Дремлет на солнышке, звенит бубенчиком",
  "Curious and a little clever": "Любопытная и немного хитрая",
  "Slow mornings, warm beanie": "Неспешные утра, тёплая шапка",
  "Reads everything twice": "Перечитывает всё дважды",
  "Always happy you're back": "Всегда рад тебя видеть",

  // connect + invite
  "Now bring": "Теперь позови", "Invite them": "Пригласить",
  "A private link that works once and expires in 48 hours": "Личная ссылка: работает один раз и действует 48 часов",
  "Copy invite link": "Скопировать ссылку", "Expires {when}": "Действует до {when}", "Create invite": "Создать приглашение",
  "Couldn't create an invitation": "Не получилось создать приглашение",
  "I have a code": "У меня есть код", "Got an invite from your person? Enter it here": "Тебе прислали приглашение? Введи код здесь",
  "Invite code": "Код приглашения", "Open invite": "Открыть приглашение",
  "{name} wants to share a little world with you": "{name} хочет разделить с тобой маленький мир",
  "Once you both agree, you'll see each other's activity, mood and little moments": "Когда вы оба согласитесь, вы будете видеть занятия, настроение и маленькие моменты друг друга",
  "Not now": "Не сейчас", "Yes, connect us": "Да, соедини нас", "Waiting for {name}": "Ждём {name}",
  "They need to say yes once more. This page updates by itself": "Осталось ещё одно «да» с той стороны. Страница обновится сама",
  "This invite doesn't exist. Check the code with your person": "Такого приглашения нет. Сверь код со своим человеком",
  "Couldn't open this invite": "Не получилось открыть приглашение", "Couldn't accept the invite": "Не получилось принять приглашение",
  "{name} invited you to": "{name} зовёт тебя в", "their little world": "свой маленький мир",
  "This invite has expired": "Срок приглашения истёк", "This invite was already used": "Это приглашение уже использовали",
  "Ask {name} for a fresh one": "{name} может прислать новое", "I already have one": "У меня уже есть аккаунт",
  "Pick your character first": "Сначала выбери персонажа", "Join {name}": "Присоединиться",

  // nav
  "Our World": "Наш мир", "World": "Мир", "Activity": "Занятия", "Letters": "Письма", "Canvas": "Холст", "Memories": "Воспоминания",
  "Our Room": "Наша комната", "Room": "Комната", "Our Pet": "Наш питомец", "Pet": "Питомец", "Settings": "Настройки",

  // world
  "Still up": "Не спится", "Good morning": "Доброе утро", "Good afternoon": "Добрый день", "Good evening": "Добрый вечер",
  "Our world": "Наш мир", "{days} in your world": "{days} в вашем мире", "together today": "вместе сегодня",
  "Your world didn't load": "Ваш мир не загрузился", "Set status": "Статус",
  "Send {name} something small": "Отправь что-нибудь милое", "Your little moments": "Ваши маленькие моменты", "{n} today": "сегодня: {n}",
  "How are you feeling?": "Как ты себя чувствуешь?", "{name} will see it next to your character": "{name} увидит это рядом с твоим персонажем",
  "Quiet for now": "Пока тихо", "Send a wave, set a mood. Little moments will gather here": "Помаши, поставь настроение. Здесь будут собираться маленькие моменты",
  "You were both here at the same time": "Вы были здесь одновременно", "Your little world was created": "Ваш маленький мир создан",
  "You're feeling {mood}": "Ты делишься настроением: {mood}", "{name} is feeling {mood}": "{name} делится настроением: {mood}",
  "Just around": "Где-то рядом", "Away": "Не здесь", "You're both here": "Вы оба здесь",
  "Online": "В сети", "Offline": "Не в сети", "Seen {when}": "Был(а) {when}", "No status yet": "Статуса пока нет", "Nothing shared right now": "Сейчас ничем не делится",
  "Detected automatically": "Определено автоматически", "Set by hand": "Вручную", "until {time}": "до {time}",
  "Computer": "Компьютер", "Phone": "Телефон", "Browser": "Браузер",

  // interactions
  "Hug": "Обнять", "Kiss": "Поцелуй", "Heart": "Сердечко", "Wave": "Помахать",
  "Hug sent": "Обнимашка отправлена", "Kiss sent": "Поцелуй отправлен", "Heart sent": "Сердечко отправлено", "Wave sent": "Привет отправлен",
  "{what} to {name}": "{what}: {name}", "Send {what} to {name}": "Отправить {name}: {what}",
  "{name} sent you a hug": "{name} обнимает тебя", "{name} sent you a kiss": "{name} целует тебя",
  "{name} sent you a heart": "{name} шлёт тебе сердечко", "{name} waved at you": "{name} машет тебе",
  "You sent a hug": "Ты обнимаешь", "You sent a kiss": "Ты шлёшь поцелуй", "You sent a heart": "Ты шлёшь сердечко", "You waved": "Ты машешь",

  // statuses (labels in the picker, verbs on the stage)
  "Studying": "Учусь", "Working": "Работаю", "Gaming": "Игры", "Playing": "Играю", "Watching something": "Что-то смотрю",
  "Listening to music": "Слушаю музыку", "Sleeping": "Сплю", "Walking": "Прогулка", "Out for a walk": "Гуляю",
  "Eating": "Еда", "Having a bite": "Перекусываю", "Relaxing": "Отдыхаю", "Busy": "Дела", "Busy for a bit": "Немного некогда",
  "Missing you": "Скучаю", "Coding": "Пишу код", "Browsing": "Интернет", "Browsing the internet": "Сижу в интернете",
  "Away from keyboard": "Не у компьютера", "Custom": "Своё",
  "Something else": "Другое", "Baking cookies": "Пеку печенье", "Custom status": "Свой статус", "For how long": "Как долго",
  "30 min": "30 мин", "1 hour": "1 час", "3 hours": "3 часа", "Until tomorrow": "До завтра", "No end": "Без срока",
  "Share status": "Поделиться статусом", "Status updated": "Статус обновлён", "Back to automatic": "Снова автоматически",
  "Couldn't update status": "Не получилось обновить статус", "Couldn't clear status": "Не получилось сбросить статус",
  "What are you up to?": "Чем занимаешься?",

  // moods (nouns: Russian adjectives would need a gender)
  "Mood": "Настроение", "Happy": "Радость", "Tired": "Усталость", "Sad": "Грусть", "Excited": "Восторг", "Relaxed": "Спокойствие",
  "Stressed": "Стресс", "Romantic": "Романтика", "Couldn't save mood": "Не получилось сохранить настроение",

  // activity page
  "What you're both up to": "Чем вы оба заняты", "Set your status": "Поставь статус",
  "A manual status wins over automatic detection until it ends or you clear it": "Ручной статус важнее автоматического, пока не закончится или пока ты его не сбросишь",
  "Automatic detection": "Автоопределение", "Needs the Little Us desktop companion": "Нужна программа Little Us для компьютера",
  "A website can't see which apps you're running. The desktop companion (Windows, macOS, Linux) will show things like \"Playing Deadlock\" or \"Coding in VS Code\" without you lifting a finger. It's not released yet":
    "Сайт не видит, какие программы у тебя открыты. Программа для компьютера (Windows, macOS, Linux) сама покажет «Играю в Deadlock» или «Пишу код в VS Code». Она пока не вышла",
  "Only the app name and a category leave your computer. Never screenshots, keystrokes or browsing history": "С компьютера уходит только название программы и категория. Никаких скриншотов, нажатий клавиш и истории браузера",
  "Pause any time from the tray icon": "Можно поставить на паузу в любой момент из трея",
  "Hide specific apps from your person": "Можно скрыть отдельные программы",

  // settings
  "Make it yours": "Настрой под себя", "Profile": "Профиль", "A line about you": "Пара слов о себе", "Collector of tiny moments": "Коллекционер маленьких моментов",
  "Profile saved": "Профиль сохранён", "Change character": "Сменить персонажа", "Appearance": "Внешний вид", "Theme": "Тема",
  "Light": "Светлая", "Dark": "Тёмная", "System": "Как в системе", "Language": "Язык", "Privacy": "Приватность",
  "Share automatic activity": "Делиться автоматическим статусом", "When the desktop companion detects what you're doing": "Когда программа для компьютера определяет, чем ты занят(а)",
  "Hide when I'm online": "Скрывать, что я в сети", "{name} will always see you as offline": "{name} всегда будет видеть тебя не в сети",
  "Hide last seen": "Скрывать время последнего визита", "Us": "Мы", "Connected with": "Твоя пара:", "since {date}": "(вместе с {date})",
  "Disconnect": "Разорвать связь", "Couldn't disconnect": "Не получилось разорвать связь", "Account": "Аккаунт",
  "Coming in a later update": "Появится в следующих обновлениях", "Export my data": "Выгрузить мои данные", "Delete account": "Удалить аккаунт",
  "Data export and account deletion are on the way": "Выгрузка данных и удаление аккаунта скоро появятся", "Disconnect?": "Разорвать связь?",
  "You and {name} will leave this little world. You'll stop seeing each other's activity and mood. You can connect again later with a new invite":
    "Вы оба покинете этот маленький мир и перестанете видеть занятия и настроение друг друга. Потом можно снова соединиться по новому приглашению",
  "Stay": "Остаться",

  // placeholders for later phases
  "Being built": "В разработке", "Phase 3": "Этап 3", "Phase 4": "Этап 4", "Phase 5": "Этап 5",
  "Slower than a text,": "Медленнее сообщения,", "warmer too": "но теплее",
  "Write letters that arrive in an envelope, with photos, drawings and voice notes. Leave ones to open later, when they miss you or can't sleep":
    "Письма, которые приходят в конверте, с фото, рисунками и голосовыми. Можно оставить письмо «на потом»: открыть, когда соскучишься или не спится",
  "Open when you miss me": "Открой, когда соскучишься", "Scheduled delivery": "Доставка по расписанию", "Voice notes": "Голосовые",
  "Read receipts": "Отметки о прочтении", "Favorites": "Избранное",
  "Draw on": "Рисуйте на", "the same page": "одном листе",
  "One shared canvas where you both draw at the same time, from anywhere. Keep the good ones, send them as letters":
    "Один общий холст, на котором вы рисуете одновременно, где бы ни были. Удачные рисунки можно сохранить и отправить письмом",
  "Live drawing together": "Рисование вместе в реальном времени", "Brushes & stickers": "Кисти и стикеры", "Undo / redo": "Отмена и повтор", "Drawing history": "История рисунков",
  "A scrapbook": "Альбом, который", "only you two": "можете открыть", "can open": "только вы двое",
  "Photos, screenshots, notes and dates, kept on a soft timeline. Albums for trips, firsts and the small stuff":
    "Фото, скриншоты, заметки и даты на уютной ленте времени. Альбомы для поездок, «первых разов» и всяких мелочей",
  "Timeline": "Лента времени", "Albums": "Альбомы", "Search": "Поиск", "Love map": "Карта ваших мест",
  "A cozy room": "Уютная комната,", "you decorate together": "которую вы обустраиваете вместе",
  "Lamps, plants, posters, a bed for naps. Every change shows up for both of you as it happens. Nothing to buy":
    "Лампы, растения, постеры, кровать для дневного сна. Каждое изменение сразу видно вам обоим. Ничего не нужно покупать",
  "Furniture": "Мебель", "Wallpapers": "Обои", "Photo frames": "Фоторамки", "Live sync": "Синхронизация вживую",
  "One small pet,": "Один маленький питомец,", "no chores": "никаких обязанностей",
  "A shared pet that gets excited when you're both here. It never gets sad if you're busy for a few days":
    "Общий питомец, который радуется, когда вы оба здесь. И никогда не грустит, если вы пару дней заняты",
  "Feed & play": "Кормить и играть", "Reacts to both of you": "Реагирует на вас обоих", "Accessories": "Аксессуары", "Pet diary": "Дневник питомца",

  // time
  "just now": "только что", "{n} min ago": "{n} мин назад", "{n} h ago": "{n} ч назад", "yesterday": "вчера", "{n} {days} ago": "{n} {days} назад",
  "just started": "только что", "for {d}": "уже {d}", "{n} min": "{n} мин", "{n} h": "{n} ч", "{h} h {m} min": "{h} ч {m} мин",
  // desktop companion
  "Playing {app}": "Играю в {app}", "Coding in {app}": "Пишу код в {app}", "Working in {app}": "Работаю в {app}", "Watching {app}": "Смотрю {app}",
  "Little Us for Windows": "Little Us для Windows",
  "A small app that sits in the tray and shows things like \"Playing Deadlock\" or \"Coding in VS Code\" without you lifting a finger":
    "Маленькая программа в трее, которая сама показывает «Играю в Deadlock» или «Пишу код в VS Code»",
  "Active {when}": "Активен {when}", "Not active yet": "Ещё не подключался", "Disconnect {name}": "Отключить {name}",
  "Computer disconnected": "Компьютер отключён", "Download for Windows": "Скачать для Windows", "Download again": "Скачать ещё раз",
  "Run LittleUs.exe. If Windows warns you, press \"More info\" → \"Run anyway\": the app isn't signed yet":
    "Запусти LittleUs.exe. Если Windows ругается, нажми «Подробнее» → «Выполнить в любом случае»: у программы пока нет подписи",
  "It opens this site with a code. Press \"Connect\"": "Она откроет этот сайт с кодом. Нажми «Подключить»",
  "Done. Pause or quit from the tray icon next to the clock": "Готово. Пауза и выход через значок в трее возле часов",
  "Turn off \"Share automatic activity\" in settings to keep it to yourself": "Выключи «Делиться автоматическим статусом» в настройках, если хочешь оставить это при себе",
  "Open this page from the Little Us app on your computer": "Открой эту страницу из программы Little Us на компьютере",
  "Computer connected": "Компьютер подключён", "You can close this tab. The app now sits in the tray next to the clock": "Вкладку можно закрыть. Программа теперь живёт в трее возле часов",
  "Go to our world": "В наш мир", "Connect this computer?": "Подключить этот компьютер?",
  "Check that the app shows the same code. It will share which game or app is open, never screenshots or what you type":
    "Проверь, что в программе тот же код. Она будет показывать, какая игра или программа открыта, но никогда не делает скриншоты и не видит, что ты печатаешь",
  "Connect": "Подключить",
  // room
  "Walls & floor": "Стены и пол", "Add": "Добавить", "Done": "Готово", "Decorate": "Обустроить",
  "An empty room, for now": "Пока пустая комната", "Press \"Decorate\" and bring in a bed, a lamp, a plant…": "Нажми «Обустроить» и принеси кровать, лампу, цветок…",
  "Flip": "Отразить", "Bring forward": "Вперёд", "Send back": "Назад", "Remove": "Убрать",
  "Drag things around. Changes show up for both of you right away": "Перетаскивай предметы. Изменения сразу видны вам обоим",
  "Everything here is free. What one of you changes, the other sees in a few seconds": "Здесь всё бесплатно. Что меняет один, другой видит через пару секунд",
  "Add to the room": "Добавить в комнату", "On the wall": "На стену", "Wallpaper": "Обои", "Floor": "Пол",
  "Couldn't move it": "Не получилось передвинуть", "Couldn't add it": "Не получилось добавить", "Couldn't remove it": "Не получилось убрать",
  "Bed": "Кровать", "Sofa": "Диван", "Armchair": "Кресло", "Desk": "Стол с компьютером", "Floor lamp": "Торшер", "Monstera": "Монстера",
  "Cactus": "Кактус", "Bookshelf": "Книжная полка", "Rug": "Коврик", "Bean bag": "Кресло-мешок", "Coffee table": "Столик", "TV": "Телевизор",
  "Window": "Окно", "Heart frame": "Рамка с сердечком", "Moon poster": "Постер с луной", "Wall shelf": "Полочка", "String lights": "Гирлянда",
  "Clock": "Часы", "Mirror": "Зеркало", "Hanging plant": "Подвесной цветок", "Cork board": "Пробковая доска", "Painting": "Картина",
  "Neon heart": "Неоновое сердце", "Calendar": "Календарь",
  "Cream": "Кремовые", "Blush": "Розовые", "Sage": "Шалфей", "Lavender": "Лаванда", "Night": "Ночные", "Stripes": "Полоски",
  "Oak": "Дуб", "Walnut": "Орех", "Tiles": "Плитка", "Carpet": "Ковролин",
  // app install + push
  "App & notifications": "Приложение и уведомления", "Little Us is installed on this device": "Little Us установлен на этом устройстве",
  "Put Little Us on your home screen: it opens like a real app, full screen, and can send you notifications":
    "Добавь Little Us на домашний экран: он будет открываться как настоящее приложение, на весь экран, и сможет присылать уведомления",
  "Install app": "Установить приложение", "Open this site in Safari": "Открой этот сайт в Safari", "Tap Share": "Нажми «Поделиться»",
  "at the bottom of the screen": "внизу экрана", "Choose": "Выбери", "Add to Home Screen": "На экран «Домой»",
  "Open Little Us from the home screen and turn on notifications": "Открой Little Us с домашнего экрана и включи уведомления",
  "Open the browser menu": "Открой меню браузера", "Add to Home screen": "Добавить на главный экран", "Install Little Us": "Установить Little Us",
  "Open Little Us from there next time": "В следующий раз открывай Little Us оттуда",
  "This browser can't show notifications from websites": "Этот браузер не умеет показывать уведомления от сайтов",
  "On iPhone, notifications work after you add Little Us to the home screen (see above)": "На iPhone уведомления работают после добавления Little Us на домашний экран (см. выше)",
  "Notifications are blocked for this site. Allow them in the browser's site settings": "Уведомления для сайта заблокированы. Разреши их в настройках сайта в браузере",
  "Notifications on this device": "Уведомления на этом устройстве", "Hugs, kisses and invites, even when Little Us is closed": "Обнимашки, поцелуи и приглашения, даже когда Little Us закрыт",
  "Turn off": "Выключить", "Turn on": "Включить", "Notifications are on": "Уведомления включены",
  "Add Little Us to your home screen": "Добавь Little Us на домашний экран",
  "Then it opens like an app and can notify you. Settings → App shows how": "Тогда он откроется как приложение и сможет присылать уведомления. Как это сделать — в настройках",
  "Get hugs as notifications": "Получай обнимашки уведомлениями", "So you don't miss a hug when the app is closed": "Чтобы не пропустить обнимашку, когда приложение закрыто",
  "How": "Как",
};
