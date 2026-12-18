import { AiServiceError } from './ai-client.js';
import { HttpAiClient } from './http-ai-client.js';

const input = {
  image: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
  contentType: 'image/png' as const,
  cropCode: 'TOMATO',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

function make(fetchFn: typeof fetch, timeoutMs = 1000) {
  return new HttpAiClient(
    { baseUrl: 'http://ai.local:8000/', timeoutMs, defaultTopK: 3 },
    fetchFn,
  );
}

async function kindOf(p: Promise<unknown>) {
  const e = await p.catch((err: unknown) => err);
  expect(e).toBeInstanceOf(AiServiceError);
  return (e as AiServiceError).kind;
}

describe('HttpAiClient (hợp đồng technical_overview mục 5)', () => {
  it('POST /predict multipart: image, crop_code, top_k; đổi kết quả sang camelCase', async () => {
    const fetchFn = vi.fn(
      async (_url: string | URL | Request, _init?: RequestInit) =>
        json({
          model_version: 'v1.2',
          inference_ms: 87,
          predictions: [
            { class_code: 'Tomato___Late_blight', probability: 0.91 },
            { class_code: 'Tomato___healthy', probability: 0.05 },
          ],
        }),
    );
    const r = await make(fetchFn as typeof fetch).predict(input);

    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe('http://ai.local:8000/predict');
    expect(init?.method).toBe('POST');
    const form = init?.body as FormData;
    expect(form.get('crop_code')).toBe('TOMATO');
    expect(form.get('top_k')).toBe('3');
    expect((form.get('image') as File).type).toBe('image/png');
    expect(r).toEqual({
      modelVersion: 'v1.2',
      inferenceMs: 87,
      predictions: [
        { classCode: 'Tomato___Late_blight', probability: 0.91 },
        { classCode: 'Tomato___healthy', probability: 0.05 },
      ],
    });
  });

  it('luôn gửi crop_code của loại cây đã chọn (OQ-05)', async () => {
    const fetchFn = vi.fn(
      async (_u: string | URL | Request, _i?: RequestInit) =>
        json({
          model_version: 'v',
          inference_ms: 1,
          predictions: [{ class_code: 'a', probability: 1 }],
        }),
    );
    await make(fetchFn as typeof fetch).predict({ ...input, cropCode: 'RICE' });
    const form = fetchFn.mock.calls[0][1]!.body as FormData;
    expect(form.get('crop_code')).toBe('RICE');
  });

  it.each([
    [400, 'bad_request'],
    [422, 'bad_request'],
    [503, 'unavailable'],
    [500, 'unavailable'],
  ])('HTTP %i → %s', async (status, kind) => {
    const fetchFn = (async () => json({}, status)) as typeof fetch;
    expect(await kindOf(make(fetchFn).predict(input))).toBe(kind);
  });

  it('OQ-96: chỉ 422 detail.code=NOT_A_LEAF là image_rejected; 422/400 khác là bad_request', async () => {
    const notLeaf = (async () =>
      json(
        { detail: { code: 'NOT_A_LEAF', message: 'Not a leaf' } },
        422,
      )) as typeof fetch;
    expect(await kindOf(make(notLeaf).predict(input))).toBe('image_rejected');

    const corrupt = (async () =>
      json({ detail: 'Ảnh hỏng hoặc sai định dạng' }, 422)) as typeof fetch;
    expect(await kindOf(make(corrupt).predict(input))).toBe('bad_request');

    const nonJson = (async () =>
      new Response('bad gateway', { status: 422 })) as typeof fetch;
    expect(await kindOf(make(nonJson).predict(input))).toBe('bad_request');

    const status400 = (async () =>
      json({ detail: { code: 'NOT_A_LEAF' } }, 400)) as typeof fetch;
    expect(await kindOf(make(status400).predict(input))).toBe('bad_request');
  });

  it('quá thời gian chờ khi đang đọc body → timeout', async () => {
    const fetchFn = (async () =>
      ({
        ok: true,
        status: 200,
        json: async () => {
          throw new DOMException('timed out', 'TimeoutError');
        },
      }) as unknown as Response) as typeof fetch;
    expect(await kindOf(make(fetchFn).predict(input))).toBe('timeout');
  });

  it('quá thời gian chờ → timeout', async () => {
    const fetchFn = ((_u: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        const signal = init?.signal;
        signal?.addEventListener('abort', () => reject(signal.reason));
      })) as typeof fetch;
    expect(await kindOf(make(fetchFn, 30).predict(input))).toBe('timeout');
  });

  it('lỗi mạng → unavailable', async () => {
    const fetchFn = (async () => {
      throw new TypeError('fetch failed');
    }) as typeof fetch;
    expect(await kindOf(make(fetchFn).predict(input))).toBe('unavailable');
  });

  it('dữ liệu sai hợp đồng (chưa sắp giảm dần, thiếu model_version) → invalid_response', async () => {
    const unsorted = (async () =>
      json({
        model_version: 'v',
        inference_ms: 1,
        predictions: [
          { class_code: 'a', probability: 0.2 },
          { class_code: 'b', probability: 0.7 },
        ],
      })) as typeof fetch;
    expect(await kindOf(make(unsorted).predict(input))).toBe(
      'invalid_response',
    );
    const noVersion = (async () =>
      json({
        inference_ms: 1,
        predictions: [{ class_code: 'a', probability: 1 }],
      })) as typeof fetch;
    expect(await kindOf(make(noVersion).predict(input))).toBe(
      'invalid_response',
    );
  });

  it('predictions trùng class_code → invalid_response', async () => {
    const duplicated = (async () =>
      json({
        model_version: 'v',
        inference_ms: 1,
        predictions: [
          { class_code: 'a', probability: 0.5 },
          { class_code: 'a', probability: 0.4 },
        ],
      })) as typeof fetch;
    expect(await kindOf(make(duplicated).predict(input))).toBe(
      'invalid_response',
    );
  });
});

describe('HttpAiClient: phản hồi sai hợp đồng', () => {
  const ok = {
    model_version: 'v1',
    inference_ms: 10,
    predictions: [{ class_code: 'a', probability: 0.9 }],
  };

  it('GET /labels: trả mảng mã lớp; dạng khác thì invalid_response', async () => {
    const labels = (body: unknown) =>
      make((async () => json(body)) as typeof fetch).getLabels();
    await expect(labels(['a', 'b'])).resolves.toEqual(['a', 'b']);
    expect(await kindOf(labels({ labels: ['a'] }))).toBe('invalid_response');
    expect(await kindOf(labels(['a', 1]))).toBe('invalid_response');
  });

  it.each([
    ['null', null],
    ['chuỗi', 'ok'],
    ['inference_ms âm', { ...ok, inference_ms: -1 }],
    ['inference_ms là chuỗi', { ...ok, inference_ms: '10' }],
    ['predictions rỗng', { ...ok, predictions: [] }],
    ['không có predictions', { ...ok, predictions: undefined }],
    ['phần tử null', { ...ok, predictions: [null] }],
    [
      'xác suất lớn hơn 1',
      { ...ok, predictions: [{ class_code: 'a', probability: 1.2 }] },
    ],
  ])('POST /predict trả %s: invalid_response', async (_name, body) => {
    const client = make((async () => json(body)) as typeof fetch);
    expect(await kindOf(client.predict(input))).toBe('invalid_response');
  });

  it('ảnh JPEG gửi với đuôi .jpg; có heatmap_url thì trả kèm', async () => {
    const fetchFn = vi.fn(
      async (_u: string | URL | Request, _i?: RequestInit) =>
        json({ ...ok, heatmap_url: 'http://ai.local/h.png' }),
    );
    const r = await make(fetchFn as typeof fetch).predict({
      ...input,
      contentType: 'image/jpeg',
    });
    const form = fetchFn.mock.calls[0][1]!.body as FormData;
    expect((form.get('image') as File).name).toBe('image.jpg');
    expect(r.heatmapUrl).toBe('http://ai.local/h.png');
  });

  it('kết nối đứt khi đang đọc phản hồi: quá giờ là timeout, còn lại là invalid_response', async () => {
    const broken = (error: unknown) =>
      make((async () => ({
        ok: true,
        status: 200,
        json: () => Promise.reject(error),
      })) as unknown as typeof fetch).predict(input);
    const timeout = Object.assign(new Error('x'), { name: 'TimeoutError' });
    expect(await kindOf(broken(timeout))).toBe('timeout');
    expect(await kindOf(broken(new SyntaxError('JSON')))).toBe(
      'invalid_response',
    );
    expect(await kindOf(broken('đứt'))).toBe('invalid_response');
  });

  it('fetch ném giá trị không phải Error: unavailable', async () => {
    const client = make((() => Promise.reject('đứt')) as typeof fetch);
    expect(await kindOf(client.predict(input))).toBe('unavailable');
  });
});
