import { jest } from '@jest/globals'

if (!globalThis.fetch) {
  globalThis.fetch = jest.fn() as unknown as typeof fetch
  globalThis.Response = class {
    constructor(public body: unknown, public init: ResponseInit = {}) {}
    get status() { return (this.init as { status?: number }).status ?? 200 }
    get ok() { return this.status >= 200 && this.status < 300 }
    async text() { return typeof this.body === 'string' ? this.body : JSON.stringify(this.body) }
    async json() { return JSON.parse(await this.text()) }
  } as unknown as typeof Response
}
