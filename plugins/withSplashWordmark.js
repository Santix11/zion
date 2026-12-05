// ORDER MATTERS: list this plugin BEFORE "expo-splash-screen" in app.json.
// Expo runs plugins last-listed first, and expo-splash-screen rewrites the same files.
const fs = require('fs')
const path = require('path')
const { IOSConfig, withAndroidStyles, withDangerousMod, withMod } = require('expo/config-plugins')
const { generateImageAsync, getPngInfo } = require('@expo/image-utils')

const CACHE = 'splash-wordmark'
const IOS_IMAGE = 'SplashScreenWordmark'
const IOS_VIEW_ID = 'ZION-SplashWordmark'
const ANDROID_DRAWABLE = 'splashscreen_branding'

const BRANDING_WIDTH = 200
const BRANDING_HEIGHT = 80
const ANDROID_DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
const IOS_SCALES = [1, 2, 3]

const getSizeAsync = async (projectRoot, image, width) => {
    const { width: pngWidth, height: pngHeight } = await getPngInfo(path.resolve(projectRoot, image))
    return { width, height: Math.round((width * pngHeight) / pngWidth) }
}

const resizeAsync = async (projectRoot, image, width, height) => {
    const { source } = await generateImageAsync(
        { projectRoot, cacheType: CACHE },
        { src: image, width, height, resizeMode: 'contain', backgroundColor: 'transparent' },
    )
    return source
}

const withIosWordmarkImage = (config, { image, width }) =>
    withDangerousMod(config, [
        'ios',
        async (config) => {
            const { projectRoot } = config.modRequest
            const size = await getSizeAsync(projectRoot, image, width)
            const folder = path.join(
                IOSConfig.Paths.getSourceRoot(projectRoot),
                'Images.xcassets',
                `${IOS_IMAGE}.imageset`,
            )
            await fs.promises.rm(folder, { recursive: true, force: true })
            await fs.promises.mkdir(folder, { recursive: true })

            const images = await Promise.all(
                IOS_SCALES.map(async (scale) => {
                    const filename = `wordmark@${scale}x.png`
                    const png = await resizeAsync(projectRoot, image, size.width * scale, size.height * scale)
                    await fs.promises.writeFile(path.join(folder, filename), png)
                    return { idiom: 'universal', filename, scale: `${scale}x` }
                }),
            )
            const contents = { images, info: { version: 1, author: 'expo' } }
            await fs.promises.writeFile(path.join(folder, 'Contents.json'), JSON.stringify(contents, null, 2))
            return config
        },
    ])

// Pinned to the screen edge, not the safe area: expo-splash-screen re-shows this view
// before the safe-area inset is known, so a safe-area pin would jump down.
const withIosWordmarkView = (config, { image, width, bottomOffset }) =>
    withMod(config, {
        platform: 'ios',
        mod: 'splashScreenStoryboard',
        action: async (config) => {
            const size = await getSizeAsync(config.modRequest.projectRoot, image, width)
            const { document } = config.modResults
            const view = document.scenes[0].scene[0].objects[0].viewController[0].view[0]
            const containerId = view.$.id
            const frame = view.rect[0].$

            const imageViews = view.subviews[0].imageView.filter(({ $ }) => $.id !== IOS_VIEW_ID)
            imageViews.push({
                $: {
                    id: IOS_VIEW_ID,
                    userLabel: IOS_IMAGE,
                    image: IOS_IMAGE,
                    contentMode: 'scaleAspectFit',
                    clipsSubviews: true,
                    userInteractionEnabled: false,
                    translatesAutoresizingMaskIntoConstraints: false,
                },
                rect: [
                    {
                        $: {
                            key: 'frame',
                            x: (frame.width - size.width) / 2,
                            y: frame.height - bottomOffset - size.height,
                            width: size.width,
                            height: size.height,
                        },
                    },
                ],
                constraints: [
                    {
                        constraint: [
                            { $: { firstAttribute: 'width', constant: size.width, id: `${IOS_VIEW_ID}-w` } },
                            { $: { firstAttribute: 'height', constant: size.height, id: `${IOS_VIEW_ID}-h` } },
                        ],
                    },
                ],
            })
            view.subviews[0].imageView = imageViews

            const constraints = view.constraints[0].constraint.filter(({ $ }) => !$.id.startsWith(IOS_VIEW_ID))
            constraints.push(
                {
                    $: {
                        firstItem: IOS_VIEW_ID,
                        firstAttribute: 'centerX',
                        secondItem: containerId,
                        secondAttribute: 'centerX',
                        id: `${IOS_VIEW_ID}-x`,
                    },
                },
                {
                    $: {
                        firstItem: containerId,
                        firstAttribute: 'bottom',
                        secondItem: IOS_VIEW_ID,
                        secondAttribute: 'bottom',
                        constant: bottomOffset,
                        id: `${IOS_VIEW_ID}-b`,
                    },
                },
            )
            view.constraints[0].constraint = constraints

            const resources = document.resources[0]
            resources.image = (resources.image ?? []).filter(({ $ }) => $.name !== IOS_IMAGE)
            resources.image.push({ $: { name: IOS_IMAGE, width: size.width, height: size.height } })
            return config
        },
    })

const withAndroidWordmarkImage = (config, { image }) =>
    withDangerousMod(config, [
        'android',
        async (config) => {
            const { projectRoot } = config.modRequest
            const res = path.join(config.modRequest.platformProjectRoot, 'app/src/main/res')

            await Promise.all(
                Object.entries(ANDROID_DENSITIES).map(async ([density, scale]) => {
                    const png = await resizeAsync(projectRoot, image, BRANDING_WIDTH * scale, BRANDING_HEIGHT * scale)
                    const folder = path.join(res, `drawable-${density}`)
                    await fs.promises.mkdir(folder, { recursive: true })
                    await fs.promises.writeFile(path.join(folder, `${ANDROID_DRAWABLE}.png`), png)
                }),
            )
            return config
        },
    ])

const withAndroidWordmarkStyle = (config) =>
    withAndroidStyles(config, (config) => {
        const splashStyle = config.modResults.resources.style?.find(({ $ }) => $.name === 'Theme.App.SplashScreen')
        if (!splashStyle) {
            throw new Error('withSplashWordmark: list it before "expo-splash-screen" in app.json plugins.')
        }
        const name = 'android:windowSplashScreenBrandingImage'
        splashStyle.item = splashStyle.item.filter(({ $ }) => $.name !== name)
        splashStyle.item.push({ $: { name }, _: `@drawable/${ANDROID_DRAWABLE}` })
        return config
    })

const withSplashWordmark = (config, { image, width = 200, bottomOffset = 58 } = {}) => {
    if (!image) {
        throw new Error('withSplashWordmark: "image" is required.')
    }
    config = withIosWordmarkImage(config, { image, width })
    config = withIosWordmarkView(config, { image, width, bottomOffset })
    config = withAndroidWordmarkImage(config, { image })
    config = withAndroidWordmarkStyle(config)
    return config
}

module.exports = withSplashWordmark
