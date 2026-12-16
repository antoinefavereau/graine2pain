import * as migration_20261116_152303_i18n_localization from './20261116_152303_i18n_localization';
import * as migration_20261214_162028_split_media_layout from './20261214_162028_split_media_layout';
import * as migration_20261215_120151_split_text_block from './20261215_120151_split_text_block';
import * as migration_20261216_142326_project_hero_media_blocks from './20261216_142326_project_hero_media_blocks';
import * as migration_20261216_180628_contact_global from './20261216_180628_contact_global';

export const migrations = [
  {
    up: migration_20261116_152303_i18n_localization.up,
    down: migration_20261116_152303_i18n_localization.down,
    name: '20261116_152303_i18n_localization',
  },
  {
    up: migration_20261214_162028_split_media_layout.up,
    down: migration_20261214_162028_split_media_layout.down,
    name: '20261214_162028_split_media_layout',
  },
  {
    up: migration_20261215_120151_split_text_block.up,
    down: migration_20261215_120151_split_text_block.down,
    name: '20261215_120151_split_text_block',
  },
  {
    up: migration_20261216_142326_project_hero_media_blocks.up,
    down: migration_20261216_142326_project_hero_media_blocks.down,
    name: '20261216_142326_project_hero_media_blocks',
  },
  {
    up: migration_20261216_180628_contact_global.up,
    down: migration_20261216_180628_contact_global.down,
    name: '20261216_180628_contact_global'
  },
];
