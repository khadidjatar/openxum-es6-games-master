require = require('esm')(module, {mode: 'auto', cjs: true});

const core = require('../../../lib/openxum-core').default;
const ai = require('../../../lib/openxum-ai').default;

let e = new core.Imperium.Engine(core.Imperium.GameType.TWO_PLAYERS, core.Imperium.Color.BLACK);
// let p1 = new ai.Specific.Imperium.ScriptingPlayer(core.Imperium.Color.BLACK, core.Imperium.Color.WHITE, e);
let p1 = new ai.Specific.Imperium.RandomPlayer(core.Imperium.Color.BLACK, core.Imperium.Color.WHITE, e);
let p2 = new ai.Generic.RandomPlayer(core.Imperium.Color.WHITE, core.Imperium.Color.BLACK, e);
let p = p1;
let moves = [];

while (!e.is_finished()) {
    let move = p.move();

    moves.push(move);
    e.move(move);
    if (e.current_color() === core.Imperium.Color.BLACK) {
        p = p1;
    } else {
        p = p2;
    }
}

console.log("Winner is " + (e.winner_is() === core.Imperium.Color.BLACK ? "black" : "white"));
for (let index = 0; index < moves.length; ++index) {
    console.log(moves[index].to_string());
}