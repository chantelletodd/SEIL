const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Lets the web build include SQLite, which is a WebAssembly file.
config.resolver.assetExts.push('wasm');

module.exports = config;
