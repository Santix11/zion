import { addSavedCode, clearSavedCodes, removeSavedCode } from '@/stores/savedCodesStore'
import { secureStorage } from '@/services/storage'

jest.mock('@/services/storage', () => ({
    secureStorage: jest.requireActual('@/test/memoryStorage').createMemoryStorage(),
}))
jest.mock('@/stores/statusCacheStore', () => ({ removeCachedStatus: jest.fn() }))

const savedCodes = () => JSON.parse(secureStorage.getString('request.savedCodes') ?? '[]')

describe('savedCodesStore', () => {
    beforeEach(() => {
        clearSavedCodes()
    })

    it('puts the newest code first', () => {
        addSavedCode('ZC-AAAA-1111', 'meal_delivery')
        addSavedCode('ZC-BBBB-2222', 'prayer_support')

        expect(savedCodes().map((saved: { code: string }) => saved.code)).toEqual(['ZC-BBBB-2222', 'ZC-AAAA-1111'])
    })

    it('never saves the same code twice', () => {
        addSavedCode('ZC-AAAA-1111', 'meal_delivery')
        addSavedCode('ZC-AAAA-1111', 'meal_delivery')

        expect(savedCodes()).toHaveLength(1)
    })

    it('removes only the chosen code and its cached status', () => {
        const { removeCachedStatus } = jest.requireMock('@/stores/statusCacheStore')
        addSavedCode('ZC-AAAA-1111', 'meal_delivery')
        addSavedCode('ZC-BBBB-2222', 'prayer_support')

        removeSavedCode('ZC-AAAA-1111')

        expect(savedCodes().map((saved: { code: string }) => saved.code)).toEqual(['ZC-BBBB-2222'])
        expect(removeCachedStatus).toHaveBeenCalledWith('ZC-AAAA-1111')
    })
})
