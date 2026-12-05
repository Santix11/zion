import { saveFlag, saveFlags } from '@/stores/flagsStore'
import { secureStorage } from '@/services/storage'

jest.mock('@/services/storage', () => ({
    secureStorage: jest.requireActual('@/test/memoryStorage').createMemoryStorage(),
}))

const flags = () => JSON.parse(secureStorage.getString('flags') ?? '{}')

describe('flagsStore', () => {
    beforeEach(() => {
        secureStorage.clearAll()
    })

    it('replaces every cached flag with the server list', () => {
        saveFlag('old_flag', true)

        saveFlags([{ key: 'home_scripture_carousel', enabled: true }])

        expect(flags()).toEqual({ home_scripture_carousel: true })
    })

    it('changes one flag and keeps the others', () => {
        saveFlags([
            { key: 'home_scripture_carousel', enabled: true },
            { key: 'other_flag', enabled: false },
        ])

        saveFlag('home_scripture_carousel', false)

        expect(flags()).toEqual({ home_scripture_carousel: false, other_flag: false })
    })
})
