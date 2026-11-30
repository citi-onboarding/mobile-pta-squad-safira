const tokens = require("./src/styles/tokens.json");

/**
 * Expo reads this file on top of app.json. It only adds the brand colors, so
 * they come from the tokens like every other color (R6).
 */
module.exports = ({ config }) => {
  const marinho = tokens.colors.brand.dark;

  return {
    ...config,
    android: {
      ...config.android,
      adaptiveIcon: {
        ...config.android.adaptiveIcon,
        backgroundColor: marinho,
      },
    },
    plugins: config.plugins.map((plugin) =>
      Array.isArray(plugin) && plugin[0] === "expo-splash-screen"
        ? [plugin[0], { ...plugin[1], backgroundColor: marinho }]
        : plugin,
    ),
  };
};
