import i18n from '@/i18n'

export const formatDateTime = (value: string | number) =>
    new Date(value).toLocaleString(i18n.language, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    })

export const formatDate = (value: string | number) =>
    new Date(value).toLocaleDateString(i18n.language, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    })