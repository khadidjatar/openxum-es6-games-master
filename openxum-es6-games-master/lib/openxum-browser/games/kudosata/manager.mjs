"use strict";

import OpenXum from '../../openxum/manager.mjs';
import Kudosata from '../../../openxum-core/games/kudosata/index.mjs';

class Manager extends OpenXum.Manager {
    constructor(t, e, g, o, s, w, f) {
        super(t, e, g, o, s, w, f);
        this.that(this);
    }

    build_move() {
        return new Kudosata.Move();
    }

    get_current_color() {
        return this._engine.current_color() === Kudosata.Color.YELLOW ? 'Yellow' : 'Red';
    }

    get_name() {
        return 'kudosata';
    }

    get_winner_color() {
        return this.engine().winner_is() === Kudosata.Color.YELLOW ? 'yellow' : 'red';
    }

    process_move() {
    }
}

export default Manager;
