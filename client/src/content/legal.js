// Legal page texts. Written by Claude, rendered by components/LegalPage.jsx.
// Shape: legalPages[key][language] = { title, updated, sections: [{ heading, paragraphs }] }
//
// Every line marked [למלא] / [TO FILL] needs real details before launch,
// and the whole text should be read by a lawyer or accountant.

const UPDATED = '2026-12-03';

export const legalPages = {
  privacy: {
    he: {
      title: 'מדיניות פרטיות',
      updated: UPDATED,
      sections: [
        {
          heading: 'מי אנחנו',
          paragraphs: [
            'האתר Art of Raziel מציג יצירות של האמן רזיאל יוסף. אין הזמנה ואין תשלום באתר. כל שאלה, יצירה או תיאום פגישה מראש נעשים בוואטסאפ דרך הכפתור באתר.',
          ],
        },
        {
          heading: 'איזה מידע נאסף',
          paragraphs: [
            'האתר לא שומר הזמנה ולא טופס פגישה. שיחה על יצירה, מחיר, משלוח או פגישה נפתחת בוואטסאפ, ומשם רזיאל מקבל את ההודעה.',
            'אם נרשמתם לאתר: מייל, שם וסיסמה. הסיסמה נשמרת מוצפנת (hash) ואיננו יכולים לראות אותה.',
            'איננו אוספים פרטי כרטיס אשראי. לא מתבצע תשלום באתר.',
          ],
        },
        {
          heading: 'למה המידע משמש',
          paragraphs: [
            'כדי להציג את הקטלוג ולפתוח שיחת וואטסאפ. איננו שולחים דיוור שיווקי בלי הסכמה, ואיננו מוכרים מידע לאף אחד.',
          ],
        },
        {
          heading: 'עם מי המידע משותף',
          paragraphs: [
            'רק עם שירותים שהאתר צריך כדי לפעול: שרת האחסון ומסד הנתונים, וכשאתם בוחרים בכך, וואטסאפ. חלק מהשירותים האלה פועלים מחוץ לישראל.',
          ],
        },
        {
          heading: 'כמה זמן נשמר המידע',
          paragraphs: [
            'פרטי חשבון, אם נרשמתם, נשמרים כל עוד החשבון קיים. שיחת הוואטסאפ נשמרת אצל וואטסאפ לפי התנאים שלהם.',
          ],
        },
        {
          heading: 'הזכויות שלכם',
          paragraphs: [
            'אתם רשאים לבקש לעיין במידע עליכם, לתקן אותו או למחוק אותו. כתבו לרזיאל בוואטסאפ דרך הכפתור באתר.',
          ],
        },
        {
          heading: 'עוגיות ואחסון בדפדפן',
          paragraphs: [
            'האתר שומר בדפדפן את שפת התצוגה ואת פרטי ההתחברות, אם התחברתם. איננו משתמשים בעוגיות פרסום או מעקב.',
          ],
        },
      ],
    },
    en: {
      title: 'Privacy Policy',
      updated: UPDATED,
      sections: [
        {
          heading: 'Who we are',
          paragraphs: [
            'Art of Raziel shows works by the artist Raziel Yosef. The site does not take an order or a payment. Any question, piece, or meeting arranged ahead of time goes to WhatsApp through the button on the site.',
          ],
        },
        {
          heading: 'What we collect',
          paragraphs: [
            'The site does not store an order or a meeting form. A conversation about a piece, a price, shipping, or a meeting opens in WhatsApp, and Raziel receives it there.',
            'If you create an account: email, name, and password. The password is stored as a hash, and we cannot see it.',
            'We do not collect credit card details. No payment is taken on the site.',
          ],
        },
        {
          heading: 'How we use it',
          paragraphs: [
            'To show the catalog and open a WhatsApp chat. We do not send marketing without your consent, and we never sell your data.',
          ],
        },
        {
          heading: 'Who we share it with',
          paragraphs: [
            'Only services the site needs to run: the hosting server and database, and WhatsApp when you choose to use it. Some of these services operate outside Israel.',
          ],
        },
        {
          heading: 'How long we keep it',
          paragraphs: [
            'Account details, if you registered, stay while the account exists. A WhatsApp chat is kept by WhatsApp under its own terms.',
          ],
        },
        {
          heading: 'Your rights',
          paragraphs: [
            'You may ask to see, correct, or delete the data we hold about you. Message Raziel on WhatsApp through the button on the site.',
          ],
        },
        {
          heading: 'Cookies and browser storage',
          paragraphs: [
            'The site keeps your display language and your sign-in, if you signed in, in your browser. We do not use advertising or tracking cookies.',
          ],
        },
      ],
    },
  },

  terms: {
    he: {
      title: 'תקנון, משלוחים והחזרות',
      updated: UPDATED,
      sections: [
        {
          heading: 'המוכר',
          paragraphs: [
            'היצירות הן של האמן רזיאל יוסף. ליצירת קשר: וואטסאפ דרך הכפתור באתר.',
          ],
        },
        {
          heading: 'איך מזמינים',
          paragraphs: [
            'בוחרים יצירה וכותבים לרזיאל בוואטסאפ. אין טופס הזמנה ואין תשלום באתר. מחיר, משלוח ופגישה מראש מתואמים שם, והעסקה מחייבת רק אחרי שסוכמה מול רזיאל.',
          ],
        },
        {
          heading: 'מחירים',
          paragraphs: [
            'המחירים באתר נקבעים בדולר אמריקאי. המחיר בשקלים שמוצג בעברית הוא לפי שער משוער. המס, המשלוח והסכום הסופי נקבעים בשיחת הוואטסאפ, לא באתר.',
          ],
        },
        {
          heading: 'מלאי והזמנה מראש',
          paragraphs: [
            'כל יצירה נעשית בעבודת יד והמלאי מוגבל. פריט שמסומן "הזמנה מראש" ייוצר לאחר ההזמנה, וזמן ההכנה יתואם איתכם.',
          ],
        },
        {
          heading: 'משלוח ואיסוף',
          paragraphs: [
            'יעד המשלוח, חברת המשלוח, הזמן המשוער והאפשרות לאסוף נקבעים מול רזיאל בוואטסאפ, לפי היצירה.',
          ],
        },
        {
          heading: 'ביטול והחזרות',
          paragraphs: [
            'ביטול לפני שהיצירה שולמה ונשלחה נעשה בהודעה בוואטסאפ.',
            'אחרי קבלת היצירה, ביטול והחזרה לפי חוק הגנת הצרכן. יצירה שהוכנה במיוחד (למשל עם שם או נוסח אישי) אינה ניתנת להחזרה, אלא אם הגיעה פגומה. מי משלם על משלוח ההחזרה ומתי מוחזר הכסף נקבעים באותה שיחה.',
          ],
        },
        {
          heading: 'אחריות',
          paragraphs: [
            'אם יצירה הגיעה פגומה או שונה ממה שסוכם, כתבו בוואטסאפ עם תמונה בהקדם. רזיאל יציע תיקון, החלפה או החזר.',
          ],
        },
      ],
    },
    en: {
      title: 'Terms, Shipping and Returns',
      updated: UPDATED,
      sections: [
        {
          heading: 'The seller',
          paragraphs: [
            'The works are by the artist Raziel Yosef. Contact is WhatsApp through the button on the site.',
          ],
        },
        {
          heading: 'How ordering works',
          paragraphs: [
            'Choose a piece and write to Raziel on WhatsApp. There is no order form and no payment on the site. Price, shipping, and a meeting ahead of time are agreed there, and a sale is binding only after you and Raziel agree.',
          ],
        },
        {
          heading: 'Prices',
          paragraphs: [
            'Prices on the site are set in US dollars. The shekel price shown in Hebrew uses an approximate rate. Tax, shipping, and the final amount are set in the WhatsApp conversation, not on the site.',
          ],
        },
        {
          heading: 'Stock and pre-orders',
          paragraphs: [
            'Every piece is handmade and stock is limited. An item marked "pre-order" is made after you order it, and the preparation time is agreed with you.',
          ],
        },
        {
          heading: 'Shipping and pickup',
          paragraphs: [
            'Where a piece is sent, which carrier is used, how long it takes, and whether pickup is possible are agreed with Raziel on WhatsApp for that piece.',
          ],
        },
        {
          heading: 'Cancellations and returns',
          paragraphs: [
            'A cancellation before a piece is paid and sent is a WhatsApp message.',
            'After delivery, cancellation and returns follow consumer protection law. A piece made especially for you (for example with a personal name or text) cannot be returned unless it arrived damaged. Who pays return shipping, and when money is returned, is agreed in that conversation.',
          ],
        },
        {
          heading: 'Damaged items',
          paragraphs: [
            'If a piece arrives damaged or different from what was agreed, send a WhatsApp message with a photo as soon as you can. Raziel will offer a repair, a replacement, or a refund.',
          ],
        },
      ],
    },
  },

  accessibility: {
    he: {
      title: 'הצהרת נגישות',
      updated: UPDATED,
      sections: [
        {
          heading: 'המחויבות שלנו',
          paragraphs: [
            'אנחנו רוצים שכל אחד ואחת יוכלו לגלוש באתר ולהזמין בו, כולל אנשים עם מוגבלות. האתר נבנה בשאיפה לעמוד בתקן הישראלי 5568 ובהנחיות WCAG 2.1 ברמה AA.',
          ],
        },
        {
          heading: 'מה עשינו',
          paragraphs: [
            'האתר מותאם לטלפונים ולמחשבים, תומך בעברית מימין לשמאל ובאנגלית, ניתן לניווט במקלדת, ולתמונות יש טקסט חלופי.',
          ],
        },
        {
          heading: 'מה עוד לא מושלם',
          paragraphs: [
            'ייתכן שחלקים באתר עדיין אינם נגישים במלואם. אנחנו ממשיכים לשפר.',
          ],
        },
        {
          heading: 'נתקלתם בבעיה?',
          paragraphs: [
            'נשמח לשמוע ולתקן. כתבו לרזיאל יוסף בוואטסאפ דרך הכפתור באתר, וציינו מה לא עבד.',
          ],
        },
      ],
    },
    en: {
      title: 'Accessibility Statement',
      updated: UPDATED,
      sections: [
        {
          heading: 'Our commitment',
          paragraphs: [
            'We want everyone, including people with disabilities, to be able to browse and order on this site. It is built to meet Israeli Standard 5568 and WCAG 2.1 level AA.',
          ],
        },
        {
          heading: 'What we did',
          paragraphs: [
            'The site works on phones and computers, supports Hebrew right to left and English, can be used with a keyboard, and images have alternative text.',
          ],
        },
        {
          heading: 'What is not perfect yet',
          paragraphs: [
            'Some parts of the site may not be fully accessible yet. We keep improving it.',
          ],
        },
        {
          heading: 'Found a problem?',
          paragraphs: [
            'Tell us and we will fix it. Message Raziel Yosef on WhatsApp through the button on the site, and say what failed.',
          ],
        },
      ],
    },
  },
};
