import "server-only";

/** Russian copies of every message the API sends to people. Keyed by the English text. */
const RU: Record<string, string> = {
  "Please sign in": "Сначала войди в аккаунт",
  "You can't do that": "Так нельзя",
  "Connect with your person first": "Сначала соединись со своим человеком",
  "Not found": "Не найдено",
  "Too many tries. Take a breath and try again in a minute": "Слишком много попыток. Выдохни и попробуй через минуту",
  "Please check the highlighted fields": "Проверь отмеченные поля",
  "Something went wrong on our side": "У нас что-то сломалось",
  "An account with this email already exists": "Аккаунт с этой почтой уже есть",
  "Email or password is wrong": "Неверная почта или пароль",
  "Invite not found": "Приглашение не найдено",
  "One of you is already connected with someone": "Кто-то из вас уже в паре",
  "Pick your character first": "Сначала выбери персонажа",
  "That username is taken": "Этот юзернейм уже занят",
  "That's your own invite. Send it to your person": "Это твоё приглашение. Отправь его своему человеку",
  "There's nothing to confirm": "Нечего подтверждать",
  "There's nothing to decline": "Нечего отклонять",
  "This invite has expired": "Срок приглашения истёк",
  "This invite was already used": "Это приглашение уже использовали",
  "This reset link has expired or was already used. Request a new one": "Ссылка для сброса устарела или уже использована. Запроси новую",
  "Waiting for your person to confirm": "Ждём, пока твой человек подтвердит",
  "You're already connected with someone": "Ты уже в паре",
  "You're not connected with anyone": "Ты пока ни с кем не в паре",
  "That doesn't look like an email": "Это не похоже на почту",
  "At least 8 characters": "Минимум 8 символов",
  "3–20 letters, numbers or _": "3–20 латинских букв, цифр или _",
  "Tell us your name": "Напиши своё имя",
  "Write your status": "Напиши свой статус",
  "The room is full. Take something out first": "Комната заполнена. Сначала убери что-нибудь",
  "That item is gone. Maybe your person moved it": "Этого предмета уже нет. Наверное, его убрал твой человек",
  "This code has expired. Start again from the app": "Код устарел. Начни заново в программе",
};

export function wantsRussian(req: unknown): boolean {
  if (!(req instanceof Request)) return false;
  const c = req.headers.get("cookie") ?? "";
  const m = /(?:^|;\s*)lu_locale=(\w+)/.exec(c);
  if (m) return m[1] === "ru";
  return /^(ru|kk)\b/i.test(req.headers.get("accept-language") ?? "");
}

export const translate = (msg: string, ru: boolean) => (ru ? RU[msg] ?? msg : msg);
