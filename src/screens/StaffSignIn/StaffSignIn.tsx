import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { SignInError, signInStaff } from '@/api/staff/auth'
import { Button } from '@/components/Button/Button'
import { Icon } from '@/components/Icon/Icon'
import { Screen } from '@/components/Screen/Screen'
import { Text } from '@/components/Text/Text'
import { TextField } from '@/components/TextField/TextField'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'

interface Credentials {
    email: string
    password: string
}

export const StaffSignIn = () => {
    const { t } = useTranslation()
    const isOnline = useIsOnline()
    const teal = useTileColors('teal')
    const rose = useTileColors('rose')
    const sky = useTileColors('sky')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const signIn = useMutation({
        mutationFn: ({ email, password }: Credentials) => signInStaff(email, password),
    })

    const reason = signIn.error instanceof SignInError ? signIn.error.reason : signIn.error ? 'unknown' : null
    const canSubmit = isOnline && email.trim() !== '' && password !== ''

    const submit = () => {
        if (canSubmit && !signIn.isPending) {
            signIn.mutate({ email, password })
        }
    }

    return (
        <Screen
            footer={
                <Button
                    text={isOnline ? t('staff.signIn.submit') : t('staff.signIn.waiting')}
                    onPress={submit}
                    disabled={!canSubmit}
                    buttonLoader={signIn.isPending}
                />
            }
        >
            <View style={[styles.badge, { backgroundColor: teal.background }]}>
                <Icon name="lock" color={teal.ink} size={26} />
            </View>
            <View style={styles.intro}>
                <Text variant="title">{t('staff.signIn.title')}</Text>
                <Text tone="muted">{t('staff.signIn.intro')}</Text>
            </View>

            <TextField
                label={t('staff.signIn.email')}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="username"
                returnKeyType="next"
            />
            <TextField
                label={t('staff.signIn.password')}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={submit}
            />

            {reason ? (
                <Tile tint="rose">
                    <Text color={rose.ink} accessibilityLiveRegion="polite">
                        {t(`staff.signIn.errors.${reason}`)}
                    </Text>
                </Tile>
            ) : null}

            <Tile tint="sky" style={styles.note}>
                <Icon name="lock" color={sky.ink} size={18} />
                <Text variant="caption" color={sky.ink} style={styles.flex}>
                    {t('staff.signIn.sessionNote')}
                </Text>
            </Tile>
        </Screen>
    )
}

const styles = StyleSheet.create({
    badge: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    intro: { gap: 6 },
    note: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    flex: { flex: 1 },
})
