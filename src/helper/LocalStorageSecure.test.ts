import { describe, it, expect } from 'vitest'
import { LocalStorageSecure } from './LocalStorageSecure'

class MockStorage implements Storage {
  private store: Record<string, string> = {}

  get length(): number {
    return Object.keys(this.store).length
  }

  clear(): void {
    this.store = {}
  }

  getItem(key: string): string | null {
    return this.store[key] || null
  }

  key(index: number): string | null {
    return Object.keys(this.store)[index] || null
  }

  removeItem(key: string): void {
    delete this.store[key]
  }

  setItem(key: string, value: string): void {
    this.store[key] = value
  }
}

describe('LocalStorageSecure', () => {
  it('should encrypt and decrypt values correctly', () => {
    const mockBackend = new MockStorage()
    const secureStorage = new LocalStorageSecure('my-secret-key', mockBackend)

    secureStorage.setItem('test-key', 'secret value')
    
    // The raw storage should hold encrypted string (not "secret value")
    expect(mockBackend.getItem('test-key')).not.toBe('secret value')
    expect(mockBackend.getItem('test-key')).toBeDefined()

    // Retrieving it should decrypt it back to "secret value"
    expect(secureStorage.getItem('test-key')).toBe('secret value')
  })

  it('should allow property access via proxy getter/setter', () => {
    const mockBackend = new MockStorage()
    const secureStorage = new LocalStorageSecure('my-secret-key', mockBackend)

    // Using Proxy Setter
    secureStorage.foo = 'bar'
    
    expect(mockBackend.getItem('foo')).not.toBe('bar')
    // Using Proxy Getter
    expect(secureStorage.foo).toBe('bar')
  })
})
