import * as migration_20261116_152303_i18n_localization from './20261116_152303_i18n_localization';
import * as migration_20261214_162028_split_media_layout from './20261214_162028_split_media_layout';

export const migrations = [
  {
    up: migration_20261116_152303_i18n_localization.up,
    down: migration_20261116_152303_i18n_localization.down,
    name: '20261116_152303_i18n_localization',
  },
  {
    up: migration_20261214_162028_split_media_layout.up,
    down: migration_20261214_162028_split_media_layout.down,
    name: '20261214_162028_split_media_layout'
  },
];
