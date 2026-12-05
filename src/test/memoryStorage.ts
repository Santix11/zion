export const createMemoryStorage = () => {
    const values = new Map<string, string>()
    return {
        getString: (key: string) => values.get(key),
        set: (key: string, value: string) => {
            values.set(key, value)
        },
        remove: (key: string) => {
            values.delete(key)
        },
        clearAll: () => values.clear(),
    }
}
