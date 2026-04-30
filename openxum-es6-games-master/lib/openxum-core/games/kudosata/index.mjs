"use strict";

import Board from './board.mjs';
import Color from './color.mjs';
import Direction from './direction.mjs';
import Disjoint_set from './disjoint_set.mjs';
import Engine from './engine.mjs';
import Phase from './phase.mjs';
import Game_type from './game_type.mjs';
import Move from './move.mjs';
import Triangle_type from './triangle_type.mjs';
import utils from './utils.mjs';


// namespace Kudosata
export default
{
    Board: Board,
    Color: Color,
    Direction: Direction,
    Disjoint_set: Disjoint_set,
    Engine: Engine,
    Phase: Phase,
    Game_type: Game_type,
    Move: Move,
    Triangle_type: Triangle_type,
    utils: utils,
}