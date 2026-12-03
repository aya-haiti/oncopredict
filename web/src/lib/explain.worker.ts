import { explain } from './explain';
self.onmessage = (e: MessageEvent<{ id: number; x: number[] }>) => {
  try {
    const r = explain(e.data.x);
    (self as unknown as Worker).postMessage({ id: e.data.id, ok: true, result: r });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id: e.data.id, ok: false, error: String(err) });
  }
};
