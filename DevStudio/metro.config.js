const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Allow bundling the offline editor page (assets/editor.html) as an asset.
config.resolver.assetExts.push('html');

module.exports = config;