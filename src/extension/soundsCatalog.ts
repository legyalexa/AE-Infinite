export interface SoundItem {
  id: string;
  name: string;
  downloadName: string;
  url: string;
  kind: 'sfx' | 'song';
  isUserUpload?: boolean;
}

/**
 * User-provided sound effect MP3s with "sound effect" stripped from names and filenames.
 * No synthetic or fabricated audio is added.
 */
export const USER_SFX_LIST: SoundItem[] = [
  {
    id: 'sfx_mogged',
    name: 'Mogged',
    downloadName: 'Mogged.mp3',
    url: '/assets/aistudio/mogged_9ab1eab7.mp3',
    kind: 'sfx',
  },
  {
    id: 'sfx_metal_pipe',
    name: 'Metal Pipe',
    downloadName: 'Metal_Pipe.mp3',
    url: '/assets/aistudio/metal_pipe_sound_effect_cf156863.mp3',
    kind: 'sfx',
  },
  {
    id: 'sfx_fahh',
    name: 'Fahh',
    downloadName: 'Fahh.mp3',
    url: '/assets/aistudio/fahh_sound_effect_73a257ef.mp3',
    kind: 'sfx',
  },
  {
    id: 'sfx_switch',
    name: 'Switch',
    downloadName: 'Switch.mp3',
    url: '/assets/aistudio/switch_sound_effect_0268e2f6.mp3',
    kind: 'sfx',
  },
  {
    id: 'sfx_vine_boom',
    name: 'Vine Boom',
    downloadName: 'Vine_Boom.mp3',
    url: '/assets/aistudio/vine_boom_sound_effect_c4dadbc0.mp3',
    kind: 'sfx',
  },
  {
    id: 'sfx_discord_mute',
    name: 'Discord Mute',
    downloadName: 'Discord_Mute.mp3',
    url: '/assets/aistudio/discordmute_4c73fcd4.mp3',
    kind: 'sfx',
  },
  {
    id: 'sfx_ding',
    name: 'Ding',
    downloadName: 'Ding.mp3',
    url: '/assets/aistudio/ding_sound_effect_bf9c08a6.mp3',
    kind: 'sfx',
  },
  {
    id: 'sfx_iphone_camera',
    name: 'iPhone Camera',
    downloadName: 'iPhone_Camera.mp3',
    url: '/assets/aistudio/iphone_camera_sound_effect_59e38873.mp3',
    kind: 'sfx',
  },
];
