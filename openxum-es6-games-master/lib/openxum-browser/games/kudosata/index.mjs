"use strict";

import Kudosata from '../../../openxum-core/games/kudosata/index.mjs';
import AI from '../../../openxum-ai/generic/index.mjs';
import Gui from './gui.mjs';
import Manager from './manager.mjs';

export default {
    Gui,
    Manager,
    Settings: {
        ai: {
            random: AI.RandomPlayer
        },
        colors: {
            first: Kudosata.Color.RED,
            init: Kudosata.Color.RED,
            list: [
                { key: Kudosata.Color.RED, value: 'red' },
                { key: Kudosata.Color.YELLOW, value: 'yellow' }
            ]
        },
        modes: {
            init: Kudosata.Game_type.SMALL,
            list: [
                { key: Kudosata.Game_type.SMALL, value: 'small' },
                { key: Kudosata.Game_type.MEDIUM, value: 'medium' },
                { key: Kudosata.Game_type.LARGE, value: 'large' }
            ]
        },
        opponent_color(color) {
            return color === Kudosata.Color.RED ? Kudosata.Color.YELLOW : Kudosata.Color.RED;
        },
        types: {
            init: 'ai',
            list: [
                { key: 'gui', value: 'GUI' },
                { key: 'ai', value: 'AI' },
                { key: 'online', value: 'Online' },
                { key: 'offline', value: 'Offline' }
            ]
        }
    }
};
