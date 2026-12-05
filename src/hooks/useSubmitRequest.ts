import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'

import { submitCareRequest } from '@/api/careRequests/submitCareRequest'
import type { RequestDraft } from '@/interfaces/CareRequest'
import { clearDraft, updateDraft } from '@/stores/draftStore'
import { startUpdatesForNewCode } from '@/stores/pushStore'
import { addSavedCode } from '@/stores/savedCodesStore'

export const useSubmitRequest = () =>
    useMutation({
        mutationFn: (draft: RequestDraft) => submitCareRequest(draft),

        // If the app is killed before an answer comes back, Home offers "Check and send".
        onMutate: () => {
            updateDraft({ sendingStartedAt: Date.now() })
        },

        onSuccess: (code, draft) => {
            // Save the code first, so it's never lost, whatever happens next.
            if (draft.careType) {
                addSavedCode(code, draft.careType)
            }
            startUpdatesForNewCode(code)
            router.replace({ pathname: '/Confirmation', params: { code } })
            clearDraft()
        },

        onError: () => {
            updateDraft({ sendingStartedAt: null })
        },
    })