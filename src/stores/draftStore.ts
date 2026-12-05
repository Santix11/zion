import * as Crypto from 'expo-crypto'
import { useMMKVObject } from 'react-native-mmkv'

import type { RequestDraft } from '@/interfaces/CareRequest'
import { secureStorage } from '@/services/storage'

const DRAFT_KEY = 'request.draft'
const DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

const isExpired = (draft: RequestDraft) => Date.now() - draft.updatedAt > DRAFT_MAX_AGE_MS

const readDraft = (): RequestDraft | null => {
    const json = secureStorage.getString(DRAFT_KEY)
    return json ? (JSON.parse(json) as RequestDraft) : null
}

const writeDraft = (draft: RequestDraft) => {
    secureStorage.set(DRAFT_KEY, JSON.stringify(draft))
}

export const startDraft = (): RequestDraft => {
    const draft: RequestDraft = {
        submissionId: Crypto.randomUUID(),
        step: 'type',
        careType: null,
        urgency: null,
        name: '',
        description: '',
        contactMethod: null,
        contactDetail: '',
        updatedAt: Date.now(),
        sendingStartedAt: null,
    }
    writeDraft(draft)
    return draft
}

export const updateDraft = (changes: Partial<Omit<RequestDraft, 'submissionId' | 'updatedAt'>>) => {
    const current = readDraft()
    if (!current) {
        return
    }
    writeDraft({ ...current, ...changes, updatedAt: Date.now() })
}

export const clearDraft = () => {
    secureStorage.remove(DRAFT_KEY)
}

export const removeExpiredDraft = () => {
    const draft = readDraft()
    if (draft && isExpired(draft)) {
        clearDraft()
    }
}

export const useDraft = (): RequestDraft | null => {
    const [draft] = useMMKVObject<RequestDraft>(DRAFT_KEY, secureStorage)
    if (!draft || isExpired(draft)) {
        return null
    }
    return draft
}