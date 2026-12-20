export const GOOGLE_FORMS_SCOPES = [
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.responses.readonly',
] as const;

export class GoogleFormsAuthError extends Error {
  constructor(message = 'Google Forms session expired. Please reconnect.') {
    super(message);
    this.name = 'GoogleFormsAuthError';
  }
}

export interface CreatedGoogleForm {
  formId: string;
  responderUri: string;
  title: string;
}

export interface GoogleFormAnswerItem {
  label: string;
  value: string;
}

export interface GoogleFormResponseEntry {
  responseId: string;
  createTime: string;
  answers: GoogleFormAnswerItem[];
}

export function isValidGoogleFormUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      (host === 'docs.google.com' && parsed.pathname.startsWith('/forms/')) ||
      host === 'forms.gle'
    );
  } catch {
    return false;
  }
}

export function isValidOptionalGoogleFormUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return isValidGoogleFormUrl(trimmed);
}

export function extractGoogleFormId(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'docs.google.com') {
      return '';
    }
    // Edit URLs carry the real API formId (/forms/d/<formId>/edit); /d/e/<publishedId> cannot be queried via Forms API.
    const match = parsed.pathname.match(/^\/forms\/d\/(?!e\/)([a-zA-Z0-9_-]{10,128})(?:\/|$)/);
    return match ? match[1] : '';
  } catch {
    return '';
  }
}

export function toGoogleFormEmbedUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!isValidGoogleFormUrl(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.toLowerCase() !== 'docs.google.com') {
      return null;
    }
    // Normalize /edit URLs to /viewform so visitors see the fillable form.
    parsed.pathname = parsed.pathname.replace(/\/edit\/?$/, '/viewform');
    parsed.searchParams.set('embedded', 'true');
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return null;
  }
}

async function parseGoogleApiError(res: Response, fallback: string): Promise<string> {
  try {
    const payload = (await res.json()) as {
      error?: { message?: string; status?: string };
    };
    const msg = payload?.error?.message;
    if (typeof msg === 'string' && msg.trim()) {
      return msg.trim();
    }
  } catch {
    // Non-JSON response
  }
  return `${fallback} (HTTP ${res.status})`;
}

/**
 * Creates a clean portfolio contact form in the signed-in user's Google account
 * with required Name, Email, Subject, and Message questions.
 */
export async function createPortfolioContactForm(
  accessToken: string,
  ownerName: string
): Promise<CreatedGoogleForm> {
  const title = `${ownerName.trim() || 'Harshul Jain'} — Portfolio Contact Form`;

  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title,
        documentTitle: title,
      },
    }),
  });

  if (createRes.status === 401 || createRes.status === 403) {
    throw new GoogleFormsAuthError(
      await parseGoogleApiError(createRes, 'Google Forms access expired or denied')
    );
  }
  if (!createRes.ok) {
    throw new Error(await parseGoogleApiError(createRes, 'Failed to create Google Form'));
  }

  const created = (await createRes.json()) as {
    formId?: string;
    responderUri?: string;
    info?: { title?: string };
  };

  const formId = created.formId ?? '';
  if (!formId) {
    throw new Error('Google Forms API did not return a form ID.');
  }

  const safeFormId = encodeURIComponent(formId.trim());
  const batchRes = await fetch(
    `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            updateFormInfo: {
              info: {
                description:
                  'Send a message regarding AI projects, collaborations, research discussions, or software engineering opportunities.',
              },
              updateMask: 'description',
            },
          },
          {
            createItem: {
              item: {
                title: 'Name',
                questionItem: {
                  question: {
                    required: true,
                    textQuestion: { paragraph: false },
                  },
                },
              },
              location: { index: 0 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Email',
                questionItem: {
                  question: {
                    required: true,
                    textQuestion: { paragraph: false },
                  },
                },
              },
              location: { index: 1 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Subject',
                questionItem: {
                  question: {
                    required: true,
                    textQuestion: { paragraph: false },
                  },
                },
              },
              location: { index: 2 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Message',
                questionItem: {
                  question: {
                    required: true,
                    textQuestion: { paragraph: true },
                  },
                },
              },
              location: { index: 3 },
            },
          },
        ],
      }),
    }
  );

  if (batchRes.status === 401 || batchRes.status === 403) {
    throw new GoogleFormsAuthError(
      await parseGoogleApiError(batchRes, 'Permission denied while adding form questions')
    );
  }
  if (!batchRes.ok) {
    throw new Error(await parseGoogleApiError(batchRes, 'Form created, but adding fields failed'));
  }

  return {
    formId,
    responderUri: created.responderUri || `https://docs.google.com/forms/d/${safeFormId}/viewform`,
    title: created.info?.title || title,
  };
}

/**
 * Fetches live responses and question titles from the linked Google Form.
 */
export async function fetchGoogleFormResponses(
  accessToken: string,
  formId: string
): Promise<{
  title: string;
  responderUri: string;
  responses: GoogleFormResponseEntry[];
}> {
  const safeFormId = encodeURIComponent(formId.trim());
  const headers = { Authorization: `Bearer ${accessToken}` };

  const [formRes, respRes] = await Promise.all([
    fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}`, { headers }),
    fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}/responses`, { headers }),
  ]);

  if (formRes.status === 401 || respRes.status === 401) {
    throw new GoogleFormsAuthError('Google Forms token expired. Please reconnect.');
  }
  if (formRes.status === 403 || respRes.status === 403) {
    throw new GoogleFormsAuthError(
      await parseGoogleApiError(
        respRes.ok ? formRes : respRes,
        'Permission denied. Make sure you connected with the Google account that owns this form.'
      )
    );
  }
  if (!formRes.ok) {
    throw new Error(await parseGoogleApiError(formRes, 'Could not load Google Form details'));
  }
  if (!respRes.ok) {
    throw new Error(await parseGoogleApiError(respRes, 'Could not load Google Form responses'));
  }

  const formJson = (await formRes.json()) as {
    info?: { title?: string };
    responderUri?: string;
    items?: Array<{
      title?: string;
      questionItem?: { question?: { questionId?: string } };
      questionGroupItem?: { questions?: Array<{ questionId?: string }> };
    }>;
  };

  const questionLabels = new Map<string, string>();
  const questionOrder: string[] = [];

  for (const item of formJson.items ?? []) {
    const qId = item.questionItem?.question?.questionId;
    if (qId) {
      questionLabels.set(qId, item.title || 'Response');
      questionOrder.push(qId);
    }
    for (const q of item.questionGroupItem?.questions ?? []) {
      if (q.questionId) {
        questionLabels.set(q.questionId, item.title || 'Response');
        questionOrder.push(q.questionId);
      }
    }
  }

  const respJson = (await respRes.json()) as {
    responses?: Array<{
      responseId?: string;
      createTime?: string;
      answers?: Record<
        string,
        {
          questionId?: string;
          textAnswers?: { answers?: Array<{ value?: string }> };
        }
      >;
    }>;
  };

  const responses: GoogleFormResponseEntry[] = (respJson.responses ?? [])
    .map((entry) => {
      const answerMap = entry.answers ?? {};
      const seen = new Set<string>();
      const answers: GoogleFormAnswerItem[] = [];

      for (const qId of questionOrder) {
        if (answerMap[qId]) {
          seen.add(qId);
          const values = (answerMap[qId].textAnswers?.answers ?? [])
            .map((a) => a.value ?? '')
            .filter(Boolean);
          if (values.length > 0) {
            answers.push({
              label: questionLabels.get(qId) ?? 'Answer',
              value: values.join(', '),
            });
          }
        }
      }

      for (const [qId, ans] of Object.entries(answerMap)) {
        if (seen.has(qId)) continue;
        const values = (ans.textAnswers?.answers ?? [])
          .map((a) => a.value ?? '')
          .filter(Boolean);
        if (values.length > 0) {
          answers.push({
            label: questionLabels.get(qId) ?? 'Answer',
            value: values.join(', '),
          });
        }
      }

      return {
        responseId: entry.responseId || `${entry.createTime || Math.random()}`,
        createTime: entry.createTime || '',
        answers,
      };
    })
    .sort((a, b) => (b.createTime || '').localeCompare(a.createTime || ''));

  return {
    title: formJson.info?.title || 'Portfolio Contact Form',
    responderUri:
      formJson.responderUri || `https://docs.google.com/forms/d/${safeFormId}/viewform`,
    responses,
  };
}
