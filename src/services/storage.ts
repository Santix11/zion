import * as Crypto from 'expo-crypto'
import * as SecureStore from 'expo-secure-store'
import { createMMKV } from 'react-native-mmkv'

const STORAGE_KEY_NAME = 'zion-care.storage-key'

const getOrCreateEncryptionKey = () => {
    const existing = SecureStore.getItem(STORAGE_KEY_NAME)
    if (existing) {
        return existing
    }

    const bytes = Crypto.getRandomBytes(16)
    const key = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
    SecureStore.setItem(STORAGE_KEY_NAME, key)

    return key
}

export const secureStorage = createMMKV({
    id: 'zion-care-secure',
    encryptionKey: getOrCreateEncryptionKey(),
    encryptionType: 'AES-256',
})

export const supabaseAuthStorage = {
    getItem: (key: string) => secureStorage.getString(key) ?? null,
    setItem: (key: string, value: string) => {
        secureStorage.set(key, value)
    },
    removeItem: (key: string) => {
        secureStorage.remove(key)
    },
}