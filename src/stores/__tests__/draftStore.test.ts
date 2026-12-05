import { clearDraft, removeExpiredDraft, startDraft, updateDraft } from '@/stores/draftStore'
import { secureStorage } from '@/services/storage'

jest.mock('@/services/storage', () => ({
    secureStorage: jest.requireActual('@/test/memoryStorage').createMemoryStorage(),
}))
jest.mock('expo-crypto', () => ({ randomUUID: () => 'submission-1' }))

const DAY = 24 * 60 * 60 * 1000

const readDraft = () => {
    const json = secureStorage.getString('request.draft')
    return json ? JSON.parse(json) : null
}

describe('draftStore', () => {
    beforeEach(() => {
        jest.useFakeTimers()
        jest.setSystemTime(new Date('2026-12-01T10:00:00Z'))
        clearDraft()
    })

    afterEach(() => {
        jest.useRealTimers()
    })

    it('starts an empty draft with a submission id that never changes', () => {
        startDraft()
        updateDraft({ careType: 'meal_delivery', description: 'Two meals this week' })

        expect(readDraft()).toMatchObject({
            submissionId: 'submission-1',
            careType: 'meal_delivery',
            description: 'Two meals this week',
        })
    })

    it('does nothing when there is no draft to update', () => {
        updateDraft({ name: 'Ana' })
        expect(readDraft()).toBeNull()
    })

    it('keeps a draft edited within the last 7 days', () => {
        startDraft()
        jest.advanceTimersByTime(7 * DAY - 1)
        removeExpiredDraft()
        expect(readDraft()).not.toBeNull()
    })

    it('deletes a draft untouched for more than 7 days', () => {
        startDraft()
        jest.advanceTimersByTime(7 * DAY + 1)
        removeExpiredDraft()
        expect(readDraft()).toBeNull()
    })

    it('restarts the 7-day clock on every edit', () => {
        startDraft()
        jest.advanceTimersByTime(6 * DAY)
        updateDraft({ name: 'Ana' })
        jest.advanceTimersByTime(6 * DAY)
        removeExpiredDraft()
        expect(readDraft()).toMatchObject({ name: 'Ana' })
    })
})
