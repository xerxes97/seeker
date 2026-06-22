export class SessionStore<T extends Record<string, any>> {
  private readyPromise: Promise<void>;
  private readyCallbacks: (() => void)[] = [];

  constructor(
    private key: string,
    private state: T,
  ) {
    this.readyPromise = this.init().then(() => {
      this.readyCallbacks.forEach(cb => cb());
    });
  }

  onReady(callback: () => void): void {
    this.readyCallbacks.push(callback);
  }

  private init(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.session.get(this.key, (stored) => {
        const saved = stored[this.key] as Partial<T> | undefined;
        if (saved) {
          Object.assign(this.state, saved);
        }
        resolve();
      });
    });
  }

  private persist(): void {
    chrome.storage.session.set({ [this.key]: this.state }).catch(() => {});
  }

  get data(): T {
    return this.state;
  }

  async awaitReady(): Promise<void> {
    await this.readyPromise;
  }

  update(mutator: (draft: T) => void): void {
    mutator(this.state);
    this.persist();
  }

  reset(initialState: T): void {
    Object.assign(this.state, initialState);
    this.persist();
  }
}
