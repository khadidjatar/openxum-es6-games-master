import OpenXum from '../../../lib/openxum-core/index.mjs';
import AI from '../../../lib/openxum-ai/index.mjs';

let e = new OpenXum.Kudosata.Engine(OpenXum.Kudosata.Game_type.SMALL, OpenXum.Kudosata.Color.RED);
let p1 = new AI.Generic.RandomPlayer(OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Color.YELLOW, e);
let p2 = new AI.Generic.RandomPlayer(OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Color.RED, e);
let p = p1;
let moves = [];

while (!e.is_finished()) {
    const move = p.move();
    console.log(move)

    moves.push(move);
    e.move(move);
    p = p === p1 ? p2 : p1;
}

console.log("Winner is " + (e.winner_is() === OpenXum.Kudosata.Color.RED ? "Red" : "Yellow"));
for (let index = 0; index < moves.length; ++index) {
    console.log(moves[index]);
}
