import { OpenSans_400Regular } from '@expo-google-fonts/open-sans/400Regular'
import { OpenSans_400Regular_Italic } from '@expo-google-fonts/open-sans/400Regular_Italic'
import { OpenSans_600SemiBold } from '@expo-google-fonts/open-sans/600SemiBold'
import { OpenSans_700Bold } from '@expo-google-fonts/open-sans/700Bold'
import { RobotoMono_700Bold } from '@expo-google-fonts/roboto-mono/700Bold'
import { Roboto_500Medium } from '@expo-google-fonts/roboto/500Medium'
import { Roboto_700Bold } from '@expo-google-fonts/roboto/700Bold'

export const fontAssets = {
    OpenSans_400Regular,
    OpenSans_400Regular_Italic,
    OpenSans_600SemiBold,
    OpenSans_700Bold,
    Roboto_500Medium,
    Roboto_700Bold,
    RobotoMono_700Bold,
}

// Don't also set fontWeight: on Android it can fall back to the system font.
export const fonts = {
    body: 'OpenSans_400Regular',
    bodyItalic: 'OpenSans_400Regular_Italic',
    bodySemiBold: 'OpenSans_600SemiBold',
    bodyBold: 'OpenSans_700Bold',
    heading: 'Roboto_500Medium',
    headingBold: 'Roboto_700Bold',
    code: 'RobotoMono_700Bold',
} as const