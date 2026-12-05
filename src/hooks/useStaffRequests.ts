import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { fetchNotificationLog } from '@/api/staff/notificationLog'
import {
    addNote,
    fetchArchivedRequests,
    fetchOpenRequests,
    fetchRequestDetail,
    fetchStaffMembers,
    updateRequest,
    type NoteKind,
    type OpenSort,
    type RequestChanges,
} from '@/api/staff/requests'

export const staffKeys = {
    open: (sort: OpenSort) => ['staff', 'open', sort] as const,
    archive: ['staff', 'archive'] as const,
    request: (id: string) => ['staff', 'request', id] as const,
    members: ['staff', 'members'] as const,
    notifyLog: ['staff', 'notifyLog'] as const,
}

export const useOpenRequests = (sort: OpenSort) =>
    useQuery({
        queryKey: staffKeys.open(sort),
        queryFn: () => fetchOpenRequests(sort),
    })

export const useArchivedRequests = () =>
    useQuery({
        queryKey: staffKeys.archive,
        queryFn: fetchArchivedRequests,
    })

export const useRequestDetail = (id: string) =>
    useQuery({
        queryKey: staffKeys.request(id),
        queryFn: () => fetchRequestDetail(id),
    })

export const useStaffMembers = () =>
    useQuery({
        queryKey: staffKeys.members,
        queryFn: fetchStaffMembers,
        staleTime: 10 * 60_000,
    })

export const useNotificationLog = () =>
    useQuery({
        queryKey: staffKeys.notifyLog,
        queryFn: fetchNotificationLog,
    })

export const useUpdateRequest = (id: string) => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (changes: RequestChanges) => updateRequest(id, changes),
        onSettled: () => queryClient.invalidateQueries({ queryKey: ['staff'] }),
    })
}

export const useAddNote = (requestId: string, kind: NoteKind) => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (body: string) => addNote(requestId, kind, body),
        onSettled: () => queryClient.invalidateQueries({ queryKey: staffKeys.request(requestId) }),
    })
}
