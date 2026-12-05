import { Stack } from 'expo-router'

import { useScreenOptions } from '@/hooks/useScreenOptions'

export const SubmitRequestLayout = () => {
    const screenOptions = useScreenOptions()

    return <Stack screenOptions={{ ...screenOptions, animationTypeForReplace: 'pop' }} />
}
