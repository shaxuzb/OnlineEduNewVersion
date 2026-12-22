const { withAndroidStyles } = require("@expo/config-plugins");

/**
 * Some launchers (MIUI/HyperOS on Android 12+) ignore
 * `windowSplashScreenBackground` and draw the starting window with the
 * theme's window background, which is grey in dark mode, and they may apply
 * "force dark" to it. This keeps the brand color in that window and turns
 * force dark off: the app draws its own dark theme.
 */
const setItem = (style, name, value) => {
  style.item = style.item ?? [];
  const existing = style.item.find((item) => item.$.name === name);
  if (existing) {
    existing._ = value;
  } else {
    style.item.push({ $: { name }, _: value });
  }
};

module.exports = function withAndroidSplashWindow(config) {
  return withAndroidStyles(config, (config) => {
    const styles = config.modResults.resources.style ?? [];

    for (const style of styles) {
      const name = style.$.name;
      if (name === "Theme.App.SplashScreen") {
        setItem(
          style,
          "android:windowBackground",
          "@color/splashscreen_background",
        );
        setItem(style, "android:forceDarkAllowed", "false");
      }
      if (name === "AppTheme") {
        setItem(style, "android:forceDarkAllowed", "false");
      }
    }

    return config;
  });
};
