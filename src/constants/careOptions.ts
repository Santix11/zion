import type { IconName } from '@/components/Icon/Icon';
import type { TileTint } from '@/components/Tile/Tile';
import type { CareType, ContactMethod, RequestStatus, Urgency } from '@/interfaces/CareRequest';
import type { ThemeColors } from '@/theme/theme';

export const CARE_TYPE_OPTIONS: Record<CareType, { icon: IconName; tint: TileTint }> = {
    hospital_visit: { icon: 'hospital', tint: 'sky' },
    meal_delivery: { icon: 'meal', tint: 'peach' },
    counseling_referral: { icon: 'counseling', tint: 'mint' },
    prayer_support: { icon: 'prayer', tint: 'butter' },
    other: { icon: 'other', tint: 'rose' },
}

export const URGENCY_OPTIONS: { value: Urgency; tint: TileTint }[] = [
    { value: 'routine', tint: 'sky' },
    { value: 'soon', tint: 'peach' },
    { value: 'urgent', tint: 'rose' },
]

export const CONTACT_METHOD_OPTIONS: Record<ContactMethod, { icon: IconName; tint: TileTint }> = {
    phone: { icon: 'phone', tint: 'sky' },
    text: { icon: 'text', tint: 'mint' },
    email: { icon: 'email', tint: 'peach' },
    none: { icon: 'noContact', tint: 'butter' },
}

export const STATUS_COLORS: Record<RequestStatus, keyof ThemeColors> = {
    received: 'received',
    in_review: 'inReview',
    assigned: 'assigned',
    completed: 'completed',
}