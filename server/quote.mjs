const fallback =
  'L’invio online non è ancora collegato alla casella. Scrivi a info@residencesoleluna.it oppure chiama il +39 0985 779029.';
const fail =
  'Non siamo riusciti a inviare la richiesta. Riprova tra poco, oppure scrivi a info@residencesoleluna.it o chiama il +39 0985 779029.';

const to = process.env.FORM_TO_EMAIL || 'info@residencesoleluna.it';
const from = process.env.FORM_FROM_EMAIL || 'Residence Soleluna <noreply@residencesoleluna.it>';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value, max) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, max);
}

function digits(value) {
  return value.replace(/\D/g, '');
}

export async function handleQuote(input) {
  const data = {
    nome: clean(input?.nome, 120),
    email: clean(input?.email, 200),
    telefono: clean(input?.telefono, 40),
    arrivo: clean(input?.arrivo, 10),
    partenza: clean(input?.partenza, 10),
    ospiti: clean(input?.ospiti, 3),
    tipologia: clean(input?.tipologia, 40),
    messaggio: clean(input?.messaggio, 4000),
    privacy: input?.privacy === true,
    company: clean(input?.company, 200),
  };

  if (data.company) {
    return { status: 200, ok: true, message: 'Richiesta registrata.' };
  }

  const guests = Number(data.ospiti);
  const valid =
    data.nome.length >= 2 &&
    emailPattern.test(data.email) &&
    digits(data.telefono).length >= 6 &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.arrivo) &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.partenza) &&
    data.partenza > data.arrivo &&
    Number.isInteger(guests) &&
    guests >= 1 &&
    guests <= 99 &&
    data.privacy;

  if (!valid) {
    return { status: 400, ok: false, message: 'Controlla i campi e invia di nuovo.' };
  }

  const key = process.env.EMAIL_PROVIDER_API_KEY;
  if (!key) {
    return { status: 503, ok: false, message: fallback };
  }

  const lines = [
    'Nuova richiesta di preventivo dal sito.',
    '',
    `Nome: ${data.nome}`,
    `Email: ${data.email}`,
    `Telefono: ${data.telefono}`,
    `Arrivo: ${data.arrivo}`,
    `Partenza: ${data.partenza}`,
    `Ospiti: ${data.ospiti}`,
  ];
  if (data.tipologia) lines.push(`Tipologia: ${data.tipologia}`);
  if (data.messaggio) lines.push('', 'Messaggio:', data.messaggio);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: data.email,
        subject: `Preventivo dal sito: ${data.nome}`,
        text: lines.join('\n'),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('Resend ha rifiutato l’invio', response.status, detail.slice(0, 400));
      return { status: 502, ok: false, message: fail };
    }
  } catch (error) {
    console.error('Invio preventivo non riuscito', error instanceof Error ? error.message : error);
    return { status: 502, ok: false, message: fail };
  }

  return {
    status: 200,
    ok: true,
    message: 'Richiesta inviata. Ti rispondiamo all’email che hai scritto.',
  };
}
