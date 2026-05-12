const BACKEND_URI = 'http://localhost:3001';

class FetchClient {
  private readonly endpoint: string;

  constructor(endpointName: string) {
    this.endpoint = endpointName;
  }

  private get baseURL(): string {
    return `${BACKEND_URI}/${this.endpoint}`;
  }

  async get<T>(path?: string): Promise<T> {
    const route = path ? `${this.baseURL}${path}` : this.baseURL;
    const res = await fetch(route, { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }

  async getOne<T>(id: string, path?: string): Promise<T> {
    const route = [this.baseURL, path, id].filter(Boolean).join('/');
    const res = await fetch(route, { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }

  async post<T>(path?: string, data?: unknown): Promise<T> {
    const route = path ? `${this.baseURL}${path}` : this.baseURL;
    const res = await fetch(route, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }

  async put<T>(path?: string, data?: unknown): Promise<T> {
    const route = path ? `${this.baseURL}${path}` : this.baseURL;
    const res = await fetch(route, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }

  async delete<T>(id: string, path?: string): Promise<T> {
    const route = [this.baseURL, path, id].filter(Boolean).join('/');
    const res = await fetch(route, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return res.json() as T;
  }
}

export default FetchClient;
