export type QuotePayload = {
  nome: string;
  email: string;
  telefono: string;
  arrivo: string;
  partenza: string;
  ospiti: string;
  tipologia: string;
  messaggio: string;
  privacy: boolean;
  company?: string;
};

export type QuoteResult = { ok: boolean; message: string };

export async function submitQuote(payload: QuotePayload): Promise<QuoteResult> {
  if (payload.company) {
    return { ok: true, message: 'Richiesta registrata.' };
  }

  const endpoint = import.meta.env.PUBLIC_QUOTE_ENDPOINT || '/api/preventivo';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        nome: payload.nome,
        email: payload.email,
        telefono: payload.telefono,
        arrivo: payload.arrivo,
        partenza: payload.partenza,
        ospiti: payload.ospiti,
        tipologia: payload.tipologia,
        messaggio: payload.messaggio,
        privacy: payload.privacy,
        company: payload.company,
      }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      return {
        ok: false,
        message:
          body?.message ||
          'Non siamo riusciti a inviare la richiesta. Riprova tra poco, oppure scrivi a info@residencesoleluna.it o chiama il +39 0985 779029.',
      };
    }
    const body = await response.json().catch(() => null);
    return {
      ok: true,
      message: body?.message || 'Richiesta inviata. Ti rispondiamo all’email che hai scritto.',
    };
  } catch {
    return {
      ok: false,
      message: `Non siamo riusciti a inviare la richiesta. Controlla la connessione, oppure scrivi a info@residencesoleluna.it o chiama il +39 0985 779029.`,
    };
  }
}
