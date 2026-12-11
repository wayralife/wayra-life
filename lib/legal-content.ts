/**
 * Privacy Policy and Terms & Conditions, in EN / PL / ES.
 *
 * A paragraph equal to COMPANY_BLOCK is replaced on the page by the
 * company details from admin Settings (name, number, address, VAT).
 * A paragraph equal to VAT_PRICES is replaced by the VAT sentence that
 * matches whether a VAT number is set.
 *
 * The English text is the binding version; PL and ES are translations.
 */

export const COMPANY_BLOCK = "{{COMPANY}}";
export const VAT_PRICES = "{{VAT_PRICES}}";
export const LEGAL_LAST_UPDATED = "2026-12-10";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  intro: string;
  translationNote?: string;
  sections: LegalSection[];
}

type Doc = "privacy" | "terms";

// Contact goes through the form on the Support page (no email address on
// the site, to keep spam bots from harvesting it).
const CONTACT_EN = "the contact form on our Support page (wayra.life/support)";
const CONTACT_PL = "formularz kontaktowy na stronie Support (wayra.life/support)";
const CONTACT_ES = "el formulario de contacto de nuestra página de Soporte (wayra.life/support)";

const EN: Record<Doc, LegalDocument> = {
  privacy: {
    title: "Privacy Policy",
    intro:
      "This policy explains what personal data WAYRA.life collects when you visit our website or buy from us, why we use it, who we share it with and what rights you have.",
    sections: [
      {
        heading: "1. Who we are",
        paragraphs: [
          "WAYRA.life is run by the business below, which is the data controller for your personal data:",
          COMPANY_BLOCK,
          `For any question about your data, or to use any of your rights, contact us through ${CONTACT_EN}.`,
        ],
      },
      {
        heading: "2. What data we collect",
        paragraphs: [
          "When you place an order: your name, email address, delivery address, phone number, the items you bought and the order history. Payment is handled by Stripe — we never see or store your full card number.",
          "If you create an account: your email address, your name if you give it, your preferred language and a password, which is stored only in encrypted (hashed) form by our database provider.",
          "If you contact us: your name, email address and your message.",
          "When you browse the website: the page you visited, the language, the page you came from and an anonymous visitor code. The code is calculated on our server from your IP address and browser type together with the date, so it changes every day. We do not store your IP address and we cannot use the code to identify you.",
        ],
      },
      {
        heading: "3. Why we use it and on what legal basis",
        paragraphs: [
          "To process, deliver and support your order, and to send you emails about it (order confirmation, dispatch with tracking, refunds) — because this is necessary to perform our contract with you.",
          "To keep accounting and tax records — because the law requires it.",
          "To answer your messages, keep the website secure, prevent fraud and understand, in general terms, how many people visit which pages — because we have a legitimate interest in running our shop well, and this has little impact on your privacy.",
          "We do not send marketing emails, and we will not do so unless you have clearly agreed to it first.",
        ],
      },
      {
        heading: "4. Who we share it with",
        paragraphs: [
          "We share data only with the companies that help us run the shop, and only as much as they need: Stripe (card payments), Supabase (secure database hosting, with data stored in London), Vercel (website hosting), Resend (sending order emails), Microsoft (our business email) and the delivery company that carries your parcel, such as Royal Mail (your name, delivery address and phone number).",
          "Some of these providers are based in, or may access data from, the United States. Where data leaves the UK, it is protected by the safeguards required by UK data protection law.",
          "We never sell your personal data.",
        ],
      },
      {
        heading: "5. How long we keep it",
        paragraphs: [
          "Order and payment records: for 6 years after the end of the financial year in which the order was placed, as required for UK tax purposes.",
          "Account data: for as long as you have an account. You can ask us to delete your account at any time; order records we must keep by law will then be kept without being linked to an account.",
          "Messages and website statistics: only for as long as they are useful, after which we delete them.",
        ],
      },
      {
        heading: "6. Your rights",
        paragraphs: [
          "You have the right to ask for a copy of your personal data, to have it corrected, to have it deleted, to restrict or object to how we use it, and to receive it in a portable format. Contact us through " +
            CONTACT_EN +
            " and we will reply within one month.",
          "If you are unhappy with how we handle your data, you can complain to the Information Commissioner's Office (ICO) at ico.org.uk. We would appreciate the chance to sort it out with you first.",
        ],
      },
      {
        heading: "7. Cookies and storage on your device",
        paragraphs: [
          "We only use what is strictly necessary for the shop to work: a sign-in cookie if you log in to your account, and your basket, which is saved in your browser so it is still there when you come back.",
          "We do not use advertising, tracking or social media cookies, and our visitor statistics work without any cookies. Because of this, we do not need to ask for your consent to cookies.",
          "When you pay, you are taken to Stripe's secure payment page, which uses its own cookies to prevent fraud. Stripe's privacy policy explains these.",
        ],
      },
      {
        heading: "8. Children",
        paragraphs: [
          "Our shop is not intended for children under 16, and we do not knowingly collect their personal data.",
        ],
      },
      {
        heading: "9. Changes to this policy",
        paragraphs: [
          "We may update this policy from time to time. The date of the latest version is shown at the bottom of this page.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    intro:
      "These terms apply when you buy from WAYRA.life. Please read them before placing an order. By placing an order you accept them. They do not affect your statutory rights as a consumer.",
    sections: [
      {
        heading: "1. About us",
        paragraphs: [
          "WAYRA.life is run by:",
          COMPANY_BLOCK,
          `You can contact us through ${CONTACT_EN}. We reply by email.`,
        ],
      },
      {
        heading: "2. Our products",
        paragraphs: [
          "Our products are made by hand by artisans in Chile from natural materials such as clay and wool. Small differences in size, shape, colour and finish compared with the photos are part of each piece and are not defects.",
          "Each product page explains what a piece is intended for (for example cooking, serving or decoration) and how to care for it. Please follow these instructions.",
          "Products marked “Coming soon” are shown for information only and cannot yet be ordered.",
        ],
      },
      {
        heading: "3. Prices and payment",
        paragraphs: [
          "All prices are in pounds sterling (GBP).",
          VAT_PRICES,
          "The delivery charge, if any, is shown at checkout before you pay. Payment is taken by card through Stripe when you place your order.",
          "If we have made an obvious mistake in a price, we will contact you and you can choose to continue at the correct price or cancel for a full refund.",
        ],
      },
      {
        heading: "4. Your order and our contract",
        paragraphs: [
          "Our contract with you is formed when we send you the order confirmation email. If, after that, we cannot supply an item (for example because a handmade piece was damaged before dispatch), we will tell you and refund you in full for that item.",
        ],
      },
      {
        heading: "5. Delivery",
        paragraphs: [
          "We currently deliver within the United Kingdom only. Orders are usually dispatched within 1–3 business days with a tracked service. Delivery times are estimates; if your order has not arrived within 30 days of your order date, you can cancel it for a full refund.",
          "The products are your responsibility once they have been delivered to the address you gave us.",
        ],
      },
      {
        heading: "6. Your right to cancel (14 days)",
        paragraphs: [
          "Under the Consumer Contracts Regulations 2013 you can change your mind and cancel your order, without giving a reason, within 14 days of the day you receive the products. To do so, contact us through " +
            CONTACT_EN +
            " (choose \"Cancel or return an order\") and give your order number. You can also simply reply to your order confirmation email.",
          "You must then send the products back to us within 14 days of telling us you are cancelling. You pay the cost of returning them unless they are faulty or we sent the wrong item. Please pack clay pieces carefully, as items damaged in return transit because of poor packaging may not be refunded in full.",
          "We will refund the price you paid, including the standard delivery charge, within 14 days of receiving the products back (or proof that you have sent them). We may reduce the refund if a product has been used or handled more than is needed to inspect it, as you would in a shop.",
        ],
      },
      {
        heading: "7. Faulty or damaged products",
        paragraphs: [
          "Under the Consumer Rights Act 2015, products must be as described, of satisfactory quality and fit for purpose. If a product arrives broken, damaged or faulty, please contact us as soon as possible, ideally with a photo of the item and the packaging. Within 30 days of delivery you can reject it for a full refund; after that, we will offer a repair, a replacement or a refund as the law provides.",
          "The natural variations of handmade products described in section 2, and damage caused by not following the care instructions, are not faults.",
        ],
      },
      {
        heading: "8. Our responsibility to you",
        paragraphs: [
          "If we fail to comply with these terms, we are responsible for loss or damage you suffer that is a foreseeable result of our breach. We are not responsible for loss that was not foreseeable, or for business losses.",
          "Nothing in these terms limits or excludes our liability for death or personal injury caused by our negligence, for fraud, or for any other liability that cannot be limited or excluded by law, including your statutory rights as a consumer.",
        ],
      },
      {
        heading: "9. Your personal data",
        paragraphs: [
          "We use your personal data as described in our Privacy Policy.",
        ],
      },
      {
        heading: "10. Law and disputes",
        paragraphs: [
          "These terms are governed by the law of England and Wales. You can bring proceedings in the courts of England and Wales; if you live in Scotland or Northern Ireland, you can also bring them in the courts of your country. If you have a complaint, please contact us first — we will do our best to put things right.",
        ],
      },
      {
        heading: "11. Changes to these terms",
        paragraphs: [
          "We may update these terms from time to time. The terms that apply to your order are the ones shown on the website when you placed it.",
        ],
      },
    ],
  },
};

const PL: Record<Doc, LegalDocument> = {
  privacy: {
    title: "Polityka prywatności",
    intro:
      "Ta polityka wyjaśnia, jakie dane osobowe zbiera WAYRA.life, gdy odwiedzasz naszą stronę lub robisz u nas zakupy, w jakim celu z nich korzystamy, komu je przekazujemy i jakie masz prawa.",
    translationNote:
      "To tłumaczenie. Wiążąca jest wersja angielska tego dokumentu.",
    sections: [
      {
        heading: "1. Kim jesteśmy",
        paragraphs: [
          "WAYRA.life prowadzi poniższa firma, która jest administratorem Twoich danych osobowych:",
          COMPANY_BLOCK,
          `W każdej sprawie dotyczącej Twoich danych, także aby skorzystać ze swoich praw, skorzystaj z ${CONTACT_PL}.`,
        ],
      },
      {
        heading: "2. Jakie dane zbieramy",
        paragraphs: [
          "Przy zamówieniu: imię i nazwisko, adres e-mail, adres dostawy, numer telefonu, kupione produkty i historię zamówień. Płatności obsługuje Stripe — nigdy nie widzimy ani nie przechowujemy pełnego numeru Twojej karty.",
          "Jeśli zakładasz konto: adres e-mail, imię i nazwisko (jeśli je podasz), preferowany język oraz hasło, które nasz dostawca bazy danych przechowuje wyłącznie w postaci zaszyfrowanej.",
          "Jeśli do nas piszesz: imię, adres e-mail i treść wiadomości.",
          "Gdy przeglądasz stronę: odwiedzoną podstronę, język, stronę, z której przyszedłeś, oraz anonimowy kod odwiedzającego. Kod jest wyliczany na naszym serwerze z adresu IP i typu przeglądarki razem z datą, więc zmienia się każdego dnia. Nie zapisujemy Twojego adresu IP i nie możemy na podstawie kodu ustalić, kim jesteś.",
        ],
      },
      {
        heading: "3. W jakim celu i na jakiej podstawie",
        paragraphs: [
          "Aby zrealizować, dostarczyć i obsłużyć Twoje zamówienie oraz wysyłać e-maile z nim związane (potwierdzenie, wysyłka z numerem śledzenia, zwroty) — bo jest to niezbędne do wykonania umowy z Tobą.",
          "Aby prowadzić księgowość i dokumentację podatkową — bo wymaga tego prawo.",
          "Aby odpowiadać na wiadomości, dbać o bezpieczeństwo strony, zapobiegać oszustwom i ogólnie wiedzieć, ile osób odwiedza poszczególne strony — bo mamy uzasadniony interes w dobrym prowadzeniu sklepu, a ma to niewielki wpływ na Twoją prywatność.",
          "Nie wysyłamy e-maili marketingowych i nie zaczniemy tego robić bez Twojej wyraźnej zgody.",
        ],
      },
      {
        heading: "4. Komu przekazujemy dane",
        paragraphs: [
          "Dane przekazujemy tylko firmom, które pomagają nam prowadzić sklep, i tylko w potrzebnym zakresie: Stripe (płatności kartą), Supabase (bezpieczna baza danych, dane przechowywane w Londynie), Vercel (hosting strony), Resend (wysyłka e-maili o zamówieniach), Microsoft (nasza poczta firmowa) oraz firmie kurierskiej, która dostarcza paczkę, np. Royal Mail (imię i nazwisko, adres dostawy i telefon).",
          "Niektórzy z tych dostawców mają siedzibę w Stanach Zjednoczonych lub mogą mieć stamtąd dostęp do danych. Gdy dane opuszczają UK, chronią je zabezpieczenia wymagane przez brytyjskie prawo ochrony danych.",
          "Nigdy nie sprzedajemy Twoich danych osobowych.",
        ],
      },
      {
        heading: "5. Jak długo przechowujemy dane",
        paragraphs: [
          "Dokumentację zamówień i płatności: przez 6 lat od końca roku obrotowego, w którym złożono zamówienie, jak wymagają tego brytyjskie przepisy podatkowe.",
          "Dane konta: tak długo, jak masz konto. W każdej chwili możesz poprosić o jego usunięcie; dokumentację zamówień, którą musimy przechowywać z mocy prawa, zachowamy wtedy bez powiązania z kontem.",
          "Wiadomości i statystyki strony: tylko tak długo, jak są przydatne, a potem je usuwamy.",
        ],
      },
      {
        heading: "6. Twoje prawa",
        paragraphs: [
          "Masz prawo poprosić o kopię swoich danych, ich poprawienie lub usunięcie, ograniczenie ich wykorzystania lub sprzeciw wobec niego, a także o przekazanie ich w formacie umożliwiającym przeniesienie. Skorzystaj z " +
            CONTACT_PL +
            ", a odpowiemy w ciągu miesiąca.",
          "Jeśli nie jesteś zadowolony ze sposobu, w jaki traktujemy Twoje dane, możesz złożyć skargę do brytyjskiego urzędu ochrony danych (Information Commissioner's Office, ICO) na ico.org.uk. Będziemy jednak wdzięczni za szansę, by najpierw wyjaśnić sprawę z Tobą.",
        ],
      },
      {
        heading: "7. Pliki cookie i dane zapisywane na urządzeniu",
        paragraphs: [
          "Używamy tylko tego, co jest niezbędne do działania sklepu: ciasteczka logowania, jeśli logujesz się na konto, oraz zapisu koszyka w przeglądarce, żeby czekał na Ciebie, gdy wrócisz.",
          "Nie używamy ciasteczek reklamowych, śledzących ani ciasteczek mediów społecznościowych, a nasze statystyki odwiedzin działają bez żadnych ciasteczek. Dlatego nie musimy prosić Cię o zgodę na cookies.",
          "Przy płatności przechodzisz na bezpieczną stronę Stripe, która używa własnych ciasteczek, aby zapobiegać oszustwom. Opisuje je polityka prywatności Stripe.",
        ],
      },
      {
        heading: "8. Dzieci",
        paragraphs: [
          "Nasz sklep nie jest przeznaczony dla dzieci poniżej 16 roku życia i świadomie nie zbieramy ich danych osobowych.",
        ],
      },
      {
        heading: "9. Zmiany polityki",
        paragraphs: [
          "Możemy od czasu do czasu aktualizować tę politykę. Data najnowszej wersji jest podana na dole strony.",
        ],
      },
    ],
  },
  terms: {
    title: "Regulamin (Terms & Conditions)",
    intro:
      "Ten regulamin obowiązuje przy zakupach w WAYRA.life. Przeczytaj go przed złożeniem zamówienia. Składając zamówienie, akceptujesz go. Regulamin nie ogranicza Twoich ustawowych praw konsumenta.",
    translationNote:
      "To tłumaczenie. Wiążąca jest wersja angielska tego dokumentu.",
    sections: [
      {
        heading: "1. O nas",
        paragraphs: [
          "WAYRA.life prowadzi:",
          COMPANY_BLOCK,
          `Możesz się z nami skontaktować przez ${CONTACT_PL}. Odpowiadamy e-mailem.`,
        ],
      },
      {
        heading: "2. Nasze produkty",
        paragraphs: [
          "Nasze produkty są robione ręcznie przez rzemieślników w Chile z naturalnych materiałów, takich jak glina i wełna. Drobne różnice w wymiarach, kształcie, kolorze i wykończeniu w porównaniu ze zdjęciami są częścią każdego egzemplarza i nie są wadami.",
          "Na stronie każdego produktu podajemy, do czego jest przeznaczony (np. do gotowania, podawania lub dekoracji) i jak o niego dbać. Prosimy stosować się do tych wskazówek.",
          "Produkty oznaczone „Coming soon” są pokazane wyłącznie informacyjnie i nie można ich jeszcze zamówić.",
        ],
      },
      {
        heading: "3. Ceny i płatność",
        paragraphs: [
          "Wszystkie ceny są podane w funtach szterlingach (GBP).",
          VAT_PRICES,
          "Koszt dostawy, jeśli występuje, jest widoczny przy płatności, zanim zapłacisz. Płatność kartą pobiera Stripe w chwili złożenia zamówienia.",
          "Jeśli popełnimy oczywisty błąd w cenie, skontaktujemy się z Tobą — możesz wtedy kontynuować zakup po prawidłowej cenie albo anulować zamówienie i otrzymać pełny zwrot.",
        ],
      },
      {
        heading: "4. Zamówienie i umowa",
        paragraphs: [
          "Umowa między nami zostaje zawarta, gdy wyślemy Ci e-mail z potwierdzeniem zamówienia. Jeśli potem nie będziemy mogli dostarczyć produktu (np. ręcznie robiony egzemplarz uszkodzi się przed wysyłką), poinformujemy Cię i zwrócimy pełną kwotę za ten produkt.",
        ],
      },
      {
        heading: "5. Dostawa",
        paragraphs: [
          "Obecnie dostarczamy wyłącznie na terenie Wielkiej Brytanii. Zamówienia wysyłamy zwykle w ciągu 1–3 dni roboczych, z numerem śledzenia. Czas dostawy jest szacunkowy; jeśli zamówienie nie dotrze w ciągu 30 dni od jego złożenia, możesz je anulować i otrzymać pełny zwrot.",
          "Od chwili dostarczenia produktów na podany adres odpowiadasz za nie Ty.",
        ],
      },
      {
        heading: "6. Prawo do odstąpienia od umowy (14 dni)",
        paragraphs: [
          "Zgodnie z Consumer Contracts Regulations 2013 możesz zmienić zdanie i anulować zamówienie bez podawania przyczyny w ciągu 14 dni od dnia otrzymania produktów. Wystarczy skorzystać z " +
            CONTACT_PL +
            " (temat „Anulowanie lub zwrot zamówienia”) i podać numer zamówienia. Możesz też po prostu odpowiedzieć na e-mail z potwierdzeniem zamówienia.",
          "Następnie odeślij produkty w ciągu 14 dni od poinformowania nas o odstąpieniu. Koszt odesłania pokrywasz Ty, chyba że produkt jest wadliwy lub wysłaliśmy niewłaściwy. Ceramikę zapakuj starannie — za produkty uszkodzone w drodze powrotnej z powodu złego opakowania zwrot może nie być pełny.",
          "Zwrócimy zapłaconą cenę razem z kosztem standardowej dostawy w ciągu 14 dni od otrzymania produktów (lub dowodu ich odesłania). Możemy obniżyć zwrot, jeśli produkt był używany lub oglądany bardziej, niż jest to potrzebne do sprawdzenia go, jak zrobiłbyś to w sklepie.",
        ],
      },
      {
        heading: "7. Produkty wadliwe lub uszkodzone",
        paragraphs: [
          "Zgodnie z Consumer Rights Act 2015 produkty muszą być zgodne z opisem, dobrej jakości i przydatne do celu. Jeśli produkt dotrze stłuczony, uszkodzony lub wadliwy, napisz do nas jak najszybciej, najlepiej ze zdjęciem produktu i opakowania. W ciągu 30 dni od dostawy możesz go odrzucić i otrzymać pełny zwrot; później zaproponujemy naprawę, wymianę lub zwrot pieniędzy zgodnie z prawem.",
          "Naturalne różnice ręcznie robionych produktów opisane w punkcie 2 oraz uszkodzenia wynikające z niestosowania się do wskazówek pielęgnacji nie są wadami.",
        ],
      },
      {
        heading: "8. Nasza odpowiedzialność",
        paragraphs: [
          "Jeśli nie dotrzymamy tego regulaminu, odpowiadamy za straty lub szkody, które są przewidywalnym skutkiem naszego naruszenia. Nie odpowiadamy za straty, których nie można było przewidzieć, ani za straty w działalności gospodarczej.",
          "Nic w tym regulaminie nie ogranicza ani nie wyłącza naszej odpowiedzialności za śmierć lub uszkodzenie ciała spowodowane naszym zaniedbaniem, za oszustwo ani za żadną inną odpowiedzialność, której prawo nie pozwala ograniczyć, w tym Twoich ustawowych praw konsumenta.",
        ],
      },
      {
        heading: "9. Twoje dane osobowe",
        paragraphs: [
          "Z Twoich danych osobowych korzystamy zgodnie z naszą Polityką prywatności.",
        ],
      },
      {
        heading: "10. Prawo właściwe i spory",
        paragraphs: [
          "Regulamin podlega prawu Anglii i Walii. Możesz wnieść sprawę do sądów Anglii i Walii; jeśli mieszkasz w Szkocji lub Irlandii Północnej, także do sądów swojego kraju. Jeśli masz reklamację, najpierw napisz do nas — zrobimy wszystko, by sprawę naprawić.",
        ],
      },
      {
        heading: "11. Zmiany regulaminu",
        paragraphs: [
          "Możemy od czasu do czasu aktualizować regulamin. Do Twojego zamówienia stosuje się wersja widoczna na stronie w chwili jego złożenia.",
        ],
      },
    ],
  },
};

const ES: Record<Doc, LegalDocument> = {
  privacy: {
    title: "Política de privacidad",
    intro:
      "Esta política explica qué datos personales recoge WAYRA.life cuando visitas nuestra web o nos compras, para qué los usamos, con quién los compartimos y qué derechos tienes.",
    translationNote:
      "Esto es una traducción. La versión en inglés de este documento es la vinculante.",
    sections: [
      {
        heading: "1. Quiénes somos",
        paragraphs: [
          "WAYRA.life está gestionada por la siguiente empresa, responsable del tratamiento de tus datos personales:",
          COMPANY_BLOCK,
          `Para cualquier consulta sobre tus datos, o para ejercer tus derechos, escríbenos mediante ${CONTACT_ES}.`,
        ],
      },
      {
        heading: "2. Qué datos recogemos",
        paragraphs: [
          "Cuando haces un pedido: tu nombre, correo electrónico, dirección de entrega, teléfono, los productos comprados y el historial de pedidos. Los pagos los gestiona Stripe: nunca vemos ni guardamos el número completo de tu tarjeta.",
          "Si creas una cuenta: tu correo electrónico, tu nombre si lo indicas, tu idioma preferido y una contraseña, que nuestro proveedor de base de datos guarda solo de forma cifrada.",
          "Si nos escribes: tu nombre, tu correo electrónico y tu mensaje.",
          "Cuando navegas por la web: la página visitada, el idioma, la página de la que vienes y un código de visitante anónimo. El código se calcula en nuestro servidor a partir de tu dirección IP y tu tipo de navegador junto con la fecha, por lo que cambia cada día. No guardamos tu dirección IP y no podemos usar el código para identificarte.",
        ],
      },
      {
        heading: "3. Para qué los usamos y con qué base legal",
        paragraphs: [
          "Para tramitar, entregar y atender tu pedido, y enviarte correos sobre él (confirmación, envío con seguimiento, reembolsos), porque es necesario para cumplir el contrato contigo.",
          "Para llevar la contabilidad y los registros fiscales, porque lo exige la ley.",
          "Para responder a tus mensajes, mantener la web segura, prevenir fraudes y saber, en términos generales, cuántas personas visitan cada página, porque tenemos un interés legítimo en gestionar bien la tienda y esto apenas afecta a tu privacidad.",
          "No enviamos correos de marketing y no lo haremos sin tu consentimiento expreso.",
        ],
      },
      {
        heading: "4. Con quién los compartimos",
        paragraphs: [
          "Solo compartimos datos con las empresas que nos ayudan a gestionar la tienda, y solo lo que necesitan: Stripe (pagos con tarjeta), Supabase (base de datos segura, con los datos guardados en Londres), Vercel (alojamiento web), Resend (envío de correos de pedidos), Microsoft (nuestro correo corporativo) y la empresa de transporte que lleva tu paquete, como Royal Mail (nombre, dirección de entrega y teléfono).",
          "Algunos de estos proveedores tienen sede en Estados Unidos o pueden acceder a los datos desde allí. Cuando los datos salen del Reino Unido, están protegidos por las garantías que exige la ley británica de protección de datos.",
          "Nunca vendemos tus datos personales.",
        ],
      },
      {
        heading: "5. Cuánto tiempo los conservamos",
        paragraphs: [
          "Registros de pedidos y pagos: 6 años desde el final del ejercicio fiscal en que se hizo el pedido, como exige la normativa fiscal británica.",
          "Datos de la cuenta: mientras tengas una cuenta. Puedes pedirnos que la eliminemos en cualquier momento; los registros de pedidos que la ley nos obliga a guardar se conservarán sin vincularlos a una cuenta.",
          "Mensajes y estadísticas de la web: solo mientras sean útiles; después los eliminamos.",
        ],
      },
      {
        heading: "6. Tus derechos",
        paragraphs: [
          "Tienes derecho a pedir una copia de tus datos personales, a que se corrijan o se eliminen, a limitar su uso u oponerte a él y a recibirlos en un formato portable. Escríbenos mediante " +
            CONTACT_ES +
            " y te responderemos en el plazo de un mes.",
          "Si no estás conforme con el tratamiento de tus datos, puedes reclamar ante la autoridad británica de protección de datos (Information Commissioner's Office, ICO) en ico.org.uk. Aun así, te agradeceríamos que nos dieras primero la oportunidad de resolverlo contigo.",
        ],
      },
      {
        heading: "7. Cookies y almacenamiento en tu dispositivo",
        paragraphs: [
          "Solo usamos lo estrictamente necesario para que la tienda funcione: una cookie de inicio de sesión si entras en tu cuenta y tu cesta, que se guarda en tu navegador para que siga ahí cuando vuelvas.",
          "No usamos cookies publicitarias, de seguimiento ni de redes sociales, y nuestras estadísticas de visitas funcionan sin cookies. Por eso no necesitamos pedirte consentimiento para las cookies.",
          "Al pagar, pasas a la página de pago segura de Stripe, que usa sus propias cookies para prevenir fraudes. La política de privacidad de Stripe las explica.",
        ],
      },
      {
        heading: "8. Menores",
        paragraphs: [
          "Nuestra tienda no está dirigida a menores de 16 años y no recogemos sus datos personales a sabiendas.",
        ],
      },
      {
        heading: "9. Cambios en esta política",
        paragraphs: [
          "Podemos actualizar esta política de vez en cuando. La fecha de la última versión aparece al final de esta página.",
        ],
      },
    ],
  },
  terms: {
    title: "Términos y condiciones",
    intro:
      "Estos términos se aplican cuando compras en WAYRA.life. Léelos antes de hacer un pedido. Al hacer un pedido los aceptas. No afectan a tus derechos legales como consumidor.",
    translationNote:
      "Esto es una traducción. La versión en inglés de este documento es la vinculante.",
    sections: [
      {
        heading: "1. Sobre nosotros",
        paragraphs: [
          "WAYRA.life está gestionada por:",
          COMPANY_BLOCK,
          `Puedes contactarnos mediante ${CONTACT_ES}. Respondemos por correo electrónico.`,
        ],
      },
      {
        heading: "2. Nuestros productos",
        paragraphs: [
          "Nuestros productos están hechos a mano por artesanos de Chile con materiales naturales como la greda y la lana. Las pequeñas diferencias de tamaño, forma, color y acabado respecto a las fotos forman parte de cada pieza y no son defectos.",
          "En la página de cada producto indicamos para qué está pensada la pieza (por ejemplo cocinar, servir o decorar) y cómo cuidarla. Sigue estas indicaciones.",
          "Los productos marcados como «Coming soon» se muestran solo a título informativo y todavía no se pueden pedir.",
        ],
      },
      {
        heading: "3. Precios y pago",
        paragraphs: [
          "Todos los precios están en libras esterlinas (GBP).",
          VAT_PRICES,
          "El coste de envío, si lo hay, se muestra al finalizar la compra, antes de pagar. El pago con tarjeta lo cobra Stripe en el momento de hacer el pedido.",
          "Si cometemos un error evidente en un precio, te contactaremos y podrás seguir con el precio correcto o cancelar el pedido con reembolso completo.",
        ],
      },
      {
        heading: "4. Tu pedido y el contrato",
        paragraphs: [
          "El contrato contigo se forma cuando te enviamos el correo de confirmación del pedido. Si después no podemos entregarte un artículo (por ejemplo, porque una pieza hecha a mano se dañó antes del envío), te avisaremos y te reembolsaremos íntegramente ese artículo.",
        ],
      },
      {
        heading: "5. Envío",
        paragraphs: [
          "Por ahora solo enviamos dentro del Reino Unido. Los pedidos se despachan normalmente en 1–3 días hábiles, con seguimiento. Los plazos de entrega son estimados; si tu pedido no ha llegado en 30 días desde la fecha del pedido, puedes cancelarlo con reembolso completo.",
          "Los productos pasan a ser tu responsabilidad una vez entregados en la dirección que nos indicaste.",
        ],
      },
      {
        heading: "6. Tu derecho de desistimiento (14 días)",
        paragraphs: [
          "Según las Consumer Contracts Regulations 2013, puedes cambiar de opinión y cancelar tu pedido sin dar ningún motivo en un plazo de 14 días desde el día en que recibes los productos. Para hacerlo, escríbenos mediante " +
            CONTACT_ES +
            " (elige «Cancelar o devolver un pedido») indicando tu número de pedido. También puedes responder al correo de confirmación de tu pedido.",
          "Después debes devolvernos los productos en un plazo de 14 días desde que nos comunicas la cancelación. Los gastos de devolución corren de tu cuenta, salvo que el producto esté defectuoso o te hayamos enviado uno equivocado. Embala bien la cerámica: los artículos dañados en la devolución por un embalaje deficiente podrían no reembolsarse por completo.",
          "Te reembolsaremos el precio pagado, incluido el envío estándar, en un plazo de 14 días desde que recibamos los productos (o una prueba de que los has enviado). Podemos reducir el reembolso si un producto se ha usado o manipulado más de lo necesario para examinarlo, como harías en una tienda.",
        ],
      },
      {
        heading: "7. Productos defectuosos o dañados",
        paragraphs: [
          "Según la Consumer Rights Act 2015, los productos deben corresponder a su descripción, tener una calidad satisfactoria y ser aptos para su uso. Si un producto llega roto, dañado o defectuoso, contáctanos lo antes posible, idealmente con una foto del artículo y del embalaje. Durante los 30 días siguientes a la entrega puedes rechazarlo y recibir el reembolso completo; después, te ofreceremos reparación, sustitución o reembolso según establece la ley.",
          "Las variaciones naturales de los productos hechos a mano descritas en el punto 2, y los daños causados por no seguir las indicaciones de cuidado, no son defectos.",
        ],
      },
      {
        heading: "8. Nuestra responsabilidad",
        paragraphs: [
          "Si no cumplimos estos términos, somos responsables de las pérdidas o daños que sufras y que sean una consecuencia previsible de nuestro incumplimiento. No somos responsables de pérdidas imprevisibles ni de pérdidas empresariales.",
          "Nada de lo dispuesto en estos términos limita o excluye nuestra responsabilidad por muerte o lesiones personales causadas por nuestra negligencia, por fraude ni por cualquier otra responsabilidad que la ley no permita limitar, incluidos tus derechos legales como consumidor.",
        ],
      },
      {
        heading: "9. Tus datos personales",
        paragraphs: [
          "Usamos tus datos personales tal como se describe en nuestra Política de privacidad.",
        ],
      },
      {
        heading: "10. Ley aplicable y conflictos",
        paragraphs: [
          "Estos términos se rigen por la ley de Inglaterra y Gales. Puedes presentar una demanda ante los tribunales de Inglaterra y Gales; si vives en Escocia o Irlanda del Norte, también ante los de tu país. Si tienes una reclamación, escríbenos primero: haremos todo lo posible por solucionarlo.",
        ],
      },
      {
        heading: "11. Cambios en estos términos",
        paragraphs: [
          "Podemos actualizar estos términos de vez en cuando. A tu pedido se aplican los términos que aparecían en la web cuando lo hiciste.",
        ],
      },
    ],
  },
};

const ALL = { en: EN, pl: PL, es: ES } as const;

export function getLegalDocument(locale: string, doc: Doc): LegalDocument {
  const set = ALL[locale as keyof typeof ALL] ?? EN;
  return set[doc];
}

/** Labels used around the documents (company block, VAT sentence, footer). */
export const LEGAL_LABELS = {
  en: {
    companyNumber: "Company number",
    vatNumber: "VAT number",
    address: "Address",
    email: "Email",
    emailUs: "Email us",
    pending: "Full company details will be published here shortly.",
    vatIncluded: "Prices include VAT.",
    vatNotRegistered:
      "We are not registered for VAT, so no VAT is added — the price shown is the price you pay.",
    lastUpdated: "Last updated",
    agree: "By paying you agree to our",
    terms: "Terms & Conditions",
    privacy: "Privacy Policy",
    and: "and",
  },
  pl: {
    companyNumber: "Numer firmy",
    vatNumber: "Numer VAT",
    address: "Adres",
    email: "E-mail",
    emailUs: "Napisz do nas",
    pending: "Pełne dane firmy zostaną tu wkrótce opublikowane.",
    vatIncluded: "Ceny zawierają VAT.",
    vatNotRegistered:
      "Nie jesteśmy zarejestrowani jako płatnik VAT, więc VAT nie jest doliczany — cena na stronie to cena, którą płacisz.",
    lastUpdated: "Ostatnia aktualizacja",
    agree: "Płacąc, akceptujesz nasz",
    terms: "Regulamin",
    privacy: "Politykę prywatności",
    and: "i",
  },
  es: {
    companyNumber: "Número de empresa",
    vatNumber: "Número de IVA",
    address: "Dirección",
    email: "Correo",
    emailUs: "Escríbenos",
    pending: "Los datos completos de la empresa se publicarán aquí en breve.",
    vatIncluded: "Los precios incluyen IVA.",
    vatNotRegistered:
      "No estamos registrados a efectos de IVA, por lo que no se añade IVA: el precio indicado es el que pagas.",
    lastUpdated: "Última actualización",
    agree: "Al pagar aceptas nuestros",
    terms: "Términos y condiciones",
    privacy: "Política de privacidad",
    and: "y la",
  },
} as const;

export function legalLabels(locale: string) {
  return LEGAL_LABELS[locale as keyof typeof LEGAL_LABELS] ?? LEGAL_LABELS.en;
}
