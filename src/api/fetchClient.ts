const BACKEND_URI = 'http://localhost:3001';

class FetchClient {
  private readonly endpoint: string;
  private readonly defaultVersion: string;

  constructor(endpointName: string, version: string = 'v1') {
    this.endpoint = endpointName;
    this.defaultVersion = version;
  }

  private resolveURL(version?: string): string {
    const v = version ?? this.defaultVersion;
    return `${BACKEND_URI}/${v}/${this.endpoint}`;
  }

  async get<T>(path?: string, version?: string): Promise<T> {
    const base = this.resolveURL(version);
    const route = path ? `${base}${path}` : base;
    const res = await fetch(route, { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }

  async getOne<T>(id: string, path?: string, version?: string): Promise<T> {
    const base = this.resolveURL(version);
    const route = [base, path, id].filter(Boolean).join('/');
    const res = await fetch(route, { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }

  async post<T>(path?: string, data?: unknown, version?: string): Promise<T> {
    const base = this.resolveURL(version);
    const route = path ? `${base}${path}` : base;
    const res = await fetch(route, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }

  async put<T>(path?: string, data?: unknown, version?: string): Promise<T> {
    const base = this.resolveURL(version);
    const route = path ? `${base}${path}` : base;
    const res = await fetch(route, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }

  async delete<T>(id: string, path?: string, version?: string): Promise<T> {
    const base = this.resolveURL(version);
    const route = [base, path, id].filter(Boolean).join('/');
    const res = await fetch(route, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }
}

export default FetchClient;
