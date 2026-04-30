"use strict";

import OpenXum from '../../openxum/manager.mjs';
import Tintas from '../../../openxum-core/games/tintas/index.mjs';
import Player from '../../../openxum-core/games/tintas/player.mjs';

class Manager extends OpenXum.Manager {
    constructor(t, e, g, o, s, w, f) {
        super(t, e, g, o, s, w, f);
        this.that(this);
    }

    build_move() {
        return new Tintas.Move();
    }

    get_current_color() {
        // Retourne la joueur courant
        let a = this.engine()._current;

        if (a === 0) {
            return "Player 1";
        }
        if (a === 1) {
            return "Player 2";
        }
        console.log("Error to in function manager get_current_color");
        return false;
    }

    static get_name() {
        return 'tintas';
    }

    get_winner_color() {
        let a = this.engine().winner_is();

        if (a === Player.PLAYER_1) {
            return "player 1";
        }
        if (a === Player.PLAYER_2) {
            return "player 2";
        }
        return a;
    }

    process_move() {
    }
}

export default Manager;
