import CryptoJS from 'crypto-js'

class InMemoryStorage implements Storage {
  private store = new Map<string, string>()
  get length() { return this.store.size }
  clear() { this.store.clear() }
  getItem(key: string) { return this.store.get(key) || null }
  key(index: number) { return Array.from(this.store.keys())[index] || null }
  removeItem(key: string) { this.store.delete(key) }
  setItem(key: string, value: string) { this.store.set(key, value) }
}

export class LocalStorageSecure implements Storage {
  private secretKey: string
  private backendStorage: Storage

  constructor(secretKey: string, backendStorage?: Storage) {
    this.secretKey = secretKey
    // Fallback to window.localStorage, or InMemoryStorage in Node/SSR environments
    this.backendStorage = backendStorage || 
      (typeof window !== 'undefined' && window.localStorage ? window.localStorage : new InMemoryStorage())


    return new Proxy(this, {
      get(target, name: string | symbol) {
        if (typeof name === 'string' && name in target) {
          const result = (target as any)[name]
          return typeof result === 'function' ? result.bind(target) : result
        }
        if (typeof name === 'string') {
          return target.getItem(name)
        }
        return undefined
      },
      set(target, name: string | symbol, value: any) {
        if (typeof name === 'string' && name in target) {
          (target as any)[name] = value
        } else if (typeof name === 'string') {
          target.setItem(name, String(value))
        }
        return true
      },
    })
  }

  [name: string]: any

  get length(): number {
    return this.backendStorage.length || 0
  }

  clear(): void {
    if (this.backendStorage.clear) {
      this.backendStorage.clear()
    }
  }

  key(index: number): string | null {
    return this.backendStorage.key ? this.backendStorage.key(index) : null
  }

  /**
   * Encrypts and stores the value in the underlying storage.
   */
  setItem(key: string, value: string): void {
    if (!this.secretKey) {
      this.backendStorage.setItem(key, value)
      return
    }
    const encryptedValue = CryptoJS.AES.encrypt(value, this.secretKey)
    this.backendStorage.setItem(key, encryptedValue.toString())
  }

  /**
   * Retrieves and decrypts the value from the underlying storage.
   */
  getItem(key: string): string | null {
    const encryptedValue = this.backendStorage.getItem(key)
    if (!encryptedValue) {
      return null
    }
    if (!this.secretKey) {
      return encryptedValue
    }
    try {
      const decryptedValue = CryptoJS.AES.decrypt(encryptedValue, this.secretKey).toString(CryptoJS.enc.Utf8)
      return decryptedValue || null
    } catch {
      return null
    }
  }

  /**
   * Removes the item from the underlying storage.
   */
  removeItem(key: string): void {
    if (this.backendStorage.removeItem) {
      this.backendStorage.removeItem(key)
    }
  }
}

