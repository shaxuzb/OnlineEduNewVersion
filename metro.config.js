const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// ✅ SVG transformer uchun to‘g‘ri sozlama
config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve("react-native-svg-transformer"),
};

// Modules run when they are first used, not all at once at startup. This is
// the default of the React Native template; Expo leaves it off.
config.transformer.getTransformOptions = async () => ({
  transform: { experimentalImportSupport: false, inlineRequires: true },
});

// ✅ `.svg` fayllarni asset emas, balki component sifatida ishlatish
config.resolver = {
  ...config.resolver,
  assetExts: config.resolver.assetExts.filter((ext) => ext !== "svg"),
  sourceExts: [...config.resolver.sourceExts, "svg"],
  resolverMainFields: ["react-native", "browser", "main"],
  platforms: ["ios", "android", "native"],
};

module.exports = config;
