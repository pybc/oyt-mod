import type { EngineInterface } from 'claude-code'
// Language: the `language` option, else Claude Code's `language` setting, else the
// process locale; English is the fallback.

type Lang = 'th' | 'en' | 'ru' | 'he'

const STRINGS = {
  en: {
    pane: 'Yok',
    openPanel: 'Open Yok panel',
    cost: 'Cost',
    tokens: 'Tokens',
    time: 'Time',
    collapse: 'Collapse',
    expand: 'Expand',
    running: 'Running',
    finished: 'Finished',
    planned: 'Planned',
    empty: 'No subagents yet.',
    round: 'round',
    failed: 'error',
    battleOn: 'Battle shown.',
    battleShow: 'Show the battle',
    battleHide: 'Hide the battle',
    stats: 'Task stats',
    sky: 'Transparent sky',
    scroll: 'Scrolling',
    enabled: 'On',
    disabled: 'Off',
    battleOff: 'Battle hidden. /oyt battle brings it back.',
    stopped: 'stopped',
    stop: 'Stop',
    stopAll: 'Stop all',
    again: 'Run again',
    result: 'Result',
    order: 'Give a new agent a task…',
    start: 'Start',
    noStop: 'This agent could not be stopped',
    noStart: 'This agent could not be started',
    after: 'after',
    tokensWord: 'tokens',
    agentsCount: 'agents',
    isRunning: 'running',
    isFinished: 'finished',
    isPlanned: 'planned',
    opened: 'Yok panel opened.',
    closed: 'Yok panel closed.',
    done: 'Done',
    plan: 'Plan',
    design: 'Design',
    tasks: 'Tasks',
    review: 'Review',
    busy: 'running',
    ctx: 'ctx',
    tier: { light: 'light', medium: 'medium', careful: 'careful', heavy: 'heavy', fable: 'fable', other: 'other' },
    effort: { low: 'low', medium: 'medium', high: 'high', xhigh: 'xhigh', max: 'max' },
  },
  th: {
    pane: 'Yok',
    openPanel: 'เปิดแผง Yok',
    cost: 'ค่าใช้จ่าย',
    tokens: 'โทเคน',
    time: 'เวลา',
    collapse: 'ย่อ',
    expand: 'ขยาย',
    running: 'กำลังทำงาน',
    finished: 'จบงานแล้ว',
    planned: 'รอคิว',
    empty: 'ยังไม่มีงานของน้องหมา',
    round: 'รอบ',
    failed: 'ล้มเหลว',
    battleOn: 'เปิดฉากต่อสู้แล้ว',
    battleShow: 'แสดงฉากต่อสู้',
    battleHide: 'ซ่อนฉากต่อสู้',
    stats: 'สถิติงาน',
    sky: 'ท้องฟ้าโปร่งใส',
    scroll: 'เลื่อนฉาก',
    enabled: 'เปิด',
    disabled: 'ปิด',
    battleOff: 'ซ่อนฉากต่อสู้แล้ว พิมพ์ /oyt battle เพื่อเปิดอีกครั้ง',
    stopped: 'หยุดแล้ว',
    stop: 'หยุด',
    stopAll: 'หยุดทั้งหมด',
    again: 'ทำอีกครั้ง',
    result: 'ผลลัพธ์',
    order: 'มอบหมายงานใหม่ให้น้องหมา…',
    start: 'เริ่ม',
    noStop: 'หยุดงานนี้ไม่ได้',
    noStart: 'เริ่มงานนี้ไม่ได้',
    after: 'หลังจาก',
    tokensWord: 'โทเคน',
    agentsCount: 'ตัว',
    isRunning: 'กำลังทำงาน',
    isFinished: 'จบงานแล้ว',
    isPlanned: 'รอคิว',
    opened: 'เปิดแผง Yok แล้ว',
    closed: 'ปิดแผง Yok แล้ว',
    done: 'เสร็จแล้ว',
    plan: 'วางแผน',
    design: 'ออกแบบ',
    tasks: 'งาน',
    review: 'ตรวจงาน',
    busy: 'กำลังทำงาน',
    ctx: 'บริบท',
    tier: { light: 'เบา', medium: 'กลาง', careful: 'ละเอียด', heavy: 'หนัก', fable: 'Fable', other: 'อื่น ๆ' },
    effort: { low: 'ต่ำ', medium: 'กลาง', high: 'สูง', xhigh: 'สูงมาก', max: 'สูงสุด' },
  },
  ru: {
    pane: 'Yok',
    openPanel: 'Открыть панель Yok',
    cost: 'Стоимость',
    tokens: 'Токены',
    time: 'Время',
    collapse: 'Свернуть',
    expand: 'Развернуть',
    running: 'Работают',
    finished: 'Завершены',
    planned: 'Запланированы',
    empty: 'Субагентов пока нет.',
    round: 'раунд',
    failed: 'ошибка',
    battleOn: 'Битва показана.',
    battleShow: 'Показать битву',
    battleHide: 'Скрыть битву',
    stats: 'Статистика задачи',
    sky: 'Прозрачное небо',
    scroll: 'Прокрутка',
    enabled: 'Вкл',
    disabled: 'Выкл',
    battleOff: 'Битва скрыта. /oyt battle вернёт её.',
    stopped: 'остановлен',
    stop: 'Остановить',
    stopAll: 'Остановить всех',
    again: 'Повторить',
    result: 'Результат',
    order: 'Задача для нового агента…',
    start: 'Запустить',
    noStop: 'Не удалось остановить агента',
    noStart: 'Не удалось запустить агента',
    after: 'после',
    tokensWord: 'токенов',
    agentsCount: 'агентов',
    isRunning: 'работает',
    isFinished: 'завершён',
    isPlanned: 'запланирована',
    opened: 'Панель агентов открыта.',
    closed: 'Панель агентов закрыта.',
    done: 'Готово',
    plan: 'План',
    design: 'Дизайн',
    tasks: 'Задачи',
    review: 'Ревью',
    busy: 'в работе',
    ctx: 'ctx',
    tier: { light: 'light', medium: 'medium', careful: 'careful', heavy: 'heavy', fable: 'fable', other: 'other' },
    effort: { low: 'low', medium: 'medium', high: 'high', xhigh: 'xhigh', max: 'max' },
  },
  he: {
    pane: 'Yok',
    openPanel: 'פתיחת חלונית Yok',
    cost: 'עלות',
    tokens: 'טוקנים',
    time: 'זמן',
    collapse: 'כיווץ',
    expand: 'הרחבה',
    running: 'פועלים',
    finished: 'הסתיימו',
    planned: 'מתוכננים',
    empty: 'עדיין אין סוכנים.',
    round: 'סבב',
    failed: 'שגיאה',
    battleOn: 'הקרב מוצג.',
    battleShow: 'הצגת הקרב',
    battleHide: 'הסתרת הקרב',
    stats: 'נתוני משימה',
    sky: 'שמיים שקופים',
    scroll: 'גלילה',
    enabled: 'פעיל',
    disabled: 'כבוי',
    battleOff: 'הקרב מוסתר. /oyt battle יחזיר אותו.',
    stopped: 'נעצר',
    stop: 'עצירה',
    stopAll: 'עצירת הכול',
    again: 'הפעלה מחדש',
    result: 'תוצאה',
    order: 'משימה לסוכן חדש…',
    start: 'הפעלה',
    noStop: 'לא ניתן לעצור את הסוכן',
    noStart: 'לא ניתן להפעיל את הסוכן',
    after: 'אחרי',
    tokensWord: 'טוקנים',
    agentsCount: 'סוכנים',
    isRunning: 'פועל',
    isFinished: 'הסתיים',
    isPlanned: 'מתוכנן',
    opened: 'חלונית הסוכנים נפתחה.',
    closed: 'חלונית הסוכנים נסגרה.',
    done: 'הושלם',
    plan: 'תכנון',
    design: 'עיצוב',
    tasks: 'משימות',
    review: 'בדיקה',
    busy: 'בעבודה',
    ctx: 'הקשר',
    tier: { light: 'קל', medium: 'בינוני', careful: 'זהיר', heavy: 'כבד', fable: 'פייבל', other: 'אחר' },
    effort: { low: 'נמוך', medium: 'בינוני', high: 'גבוה', xhigh: 'גבוה מאוד', max: 'מקסימלי' },
  },
} as const

// Module scope is fine here: session.start sets it again on every (re)load.
let lang: Lang = 'en'
export const tr = () => STRINGS[lang]

// Hebrew draws every row mirrored: figure and title on the right, numbers on the left.
export const isRtl = () => lang === 'he'

// Tier and effort words as shown; anything unknown shows as it came.
export const tierWord = (tier: string): string => (tr().tier as Record<string, string>)[tier] ?? tier
export const effortWord = (effort: string): string => (tr().effort as Record<string, string>)[effort] ?? effort

const isRussian = (v: unknown): boolean => typeof v === 'string' && /^(ru|russian|рус)/i.test(v.trim())
const isHebrew = (v: unknown): boolean => typeof v === 'string' && /^(he|iw|hebrew|עברית)/i.test(v.trim())
const langOf = (v: unknown): Lang =>
  typeof v === 'string' && /^(th(?:$|[-_.])|thai|(?:ภาษา)?ไทย)/i.test(v.trim())
    ? 'th'
    : isHebrew(v)
      ? 'he'
      : isRussian(v)
        ? 'ru'
        : 'en'

async function detectLang($: EngineInterface, option: unknown): Promise<Lang> {
  if (option === 'th' || option === 'en' || option === 'ru' || option === 'he') return option
  try {
    const settings = (await $.settings.read()) as Record<string, unknown>
    if (typeof settings.language === 'string' && settings.language.trim()) return langOf(settings.language)
  } catch {
    // No settings: fall through to the locale.
  }
  const locale = (await $.env.get('LC_ALL')) || (await $.env.get('LC_MESSAGES')) || (await $.env.get('LANG'))
  return langOf(locale)
}

export async function configureLanguage($: EngineInterface, option: unknown) {
  lang = await detectLang($, option)
}
