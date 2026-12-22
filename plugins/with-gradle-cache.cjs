const { withGradleProperties } = require('@expo/config-plugins');

module.exports = function withGradleCache(config) {
  return withGradleProperties(config, (config) => {
    const buildCacheProperty = config.modResults.find(
      (property) => property.type === 'property' && property.key === 'org.gradle.caching',
    );

    if (buildCacheProperty) {
      buildCacheProperty.value = 'true';
    } else {
      config.modResults.push({
        type: 'property',
        key: 'org.gradle.caching',
        value: 'true',
      });
    }

    return config;
  });
};
