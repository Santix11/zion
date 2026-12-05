import { registerPush, unregisterPush } from '@/api/careRequests/pushUpdates'
import { secureStorage } from '@/services/storage'
import { declineUpdates, flushPendingStops, startUpdates, stopUpdates } from '@/stores/pushStore'

jest.mock('@/services/storage', () => ({
    secureStorage: jest.requireActual('@/test/memoryStorage').createMemoryStorage(),
}))
jest.mock('@/api/careRequests/pushUpdates', () => ({
    registerPush: jest.fn(),
    unregisterPush: jest.fn(),
}))

const TOKEN = 'ExponentPushToken[test]'
const settings = () => JSON.parse(secureStorage.getString('push.updates') ?? '{}')
const register = jest.mocked(registerPush)
const unregister = jest.mocked(unregisterPush)

describe('pushStore', () => {
    beforeEach(() => {
        secureStorage.remove('push.updates')
        register.mockReset().mockResolvedValue()
        unregister.mockReset().mockResolvedValue()
    })

    it('turning updates on signs up every code and saves the token', async () => {
        await startUpdates(['ZC-AAAA-1111', 'ZC-BBBB-2222'], TOKEN)

        expect(register).toHaveBeenCalledTimes(2)
        expect(settings()).toMatchObject({ enabled: true, declined: false, token: TOKEN })
    })

    it('stopping updates while offline keeps the codes queued until a retry works', async () => {
        await startUpdates(['ZC-AAAA-1111'], TOKEN)
        unregister.mockRejectedValue(new Error('offline'))

        await stopUpdates(['ZC-AAAA-1111'])
        expect(settings().pendingStops).toEqual(['ZC-AAAA-1111'])

        unregister.mockResolvedValue()
        await flushPendingStops()
        expect(settings().pendingStops).toEqual([])
    })

    it('only clears the codes that were actually stopped', async () => {
        await startUpdates(['ZC-AAAA-1111', 'ZC-BBBB-2222'], TOKEN)
        unregister.mockImplementation(async (code) => {
            if (code === 'ZC-BBBB-2222') {
                throw new Error('offline')
            }
        })

        await stopUpdates(['ZC-AAAA-1111', 'ZC-BBBB-2222'])

        expect(settings().pendingStops).toEqual(['ZC-BBBB-2222'])
    })

    it('turning updates off in Settings also stops asking on Confirmation', async () => {
        await startUpdates(['ZC-AAAA-1111'], TOKEN)
        await stopUpdates(['ZC-AAAA-1111'], { turnOff: true })

        expect(settings()).toMatchObject({ enabled: false, declined: true })
    })

    it('remembers a No', () => {
        declineUpdates()
        expect(settings().declined).toBe(true)
    })
})
