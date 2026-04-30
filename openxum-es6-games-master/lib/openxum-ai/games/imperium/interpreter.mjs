"use strict";

import jison from "../../node_modules/jison/lib/jison.js";

import OpenXum from '../../../openxum-core/openxum/index.mjs';
import Move from "../../../openxum-core/games/imperium/move.mjs";
import MoveType from "../../../openxum-core/games/imperium/move_type.mjs";

class Interpreter {
    constructor(engine) {
        this._engine = engine;
    }

// public methods
    move_script() {
        // const script = "(g, w) = arg max[g in move_groups(*), w in out_ways(location(g))](move_capability(g, type(w)))\n" +
        //     "if (g exists) [ new move(g, w) ] [ new no_move ]\n";

        const list = this._engine.get_possible_move_list();

        return list[Math.floor(Math.random() * list.length)];
    }
}

export default Interpreter;