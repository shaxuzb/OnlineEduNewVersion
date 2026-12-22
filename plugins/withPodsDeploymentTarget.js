const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("node:fs");
const path = require("node:path");

// Some pods (react-native-blob-util, RNDeviceInfo, SDWebImage, RNSVG,
// AsyncStorage...) declare old iOS deployment targets (9.0-13.4) on their
// resource-bundle targets. New Xcode only accepts 15.0+, so the build fails.
// This raises every pod target below MIN_IOS to MIN_IOS (Expo SDK 53 minimum).
const MIN_IOS = "15.1";

module.exports = function withPodsDeploymentTarget(config) {
  return withDangerousMod(config, [
    "ios",
    async (config) => {
      const podfilePath = path.join(
        config.modRequest.platformProjectRoot,
        "Podfile",
      );

      if (!fs.existsSync(podfilePath)) return config;

      let podfile = fs.readFileSync(podfilePath, "utf8");

      const marker = "# @generated begin pods-deployment-target";

      if (podfile.includes(marker)) {
        return config;
      }

      const patchCode = `
  ${marker}
  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |build_config|
      current = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
      if current.nil? || Gem::Version.new(current) < Gem::Version.new('${MIN_IOS}')
        build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '${MIN_IOS}'
      end
    end
  end
  # @generated end pods-deployment-target
`;

      if (podfile.match(/post_install do \|installer\|/)) {
        podfile = podfile.replace(
          /post_install do \|installer\|/,
          (match) => `${match}\n${patchCode}`,
        );
      } else {
        podfile += `

post_install do |installer|
${patchCode}
end
`;
      }

      fs.writeFileSync(podfilePath, podfile);
      return config;
    },
  ]);
};
