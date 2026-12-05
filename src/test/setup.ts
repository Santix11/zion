jest.mock('react-native-mmkv', () => ({
    createMMKV: jest.fn(),
    useMMKVObject: jest.fn(() => [undefined, jest.fn()]),
    useMMKVString: jest.fn(() => [undefined, jest.fn()]),
}))
