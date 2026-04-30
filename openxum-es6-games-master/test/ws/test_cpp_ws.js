require = require('esm')(module, {mode: 'auto', cjs: true});

const core = require('../../lib/openxum-core').default;
const ai = require('../../lib/openxum-ai').default;
const RestWebServicePlayer = require('./rest_web_service_player');

const namespace = core.Kudosata;
let e = new namespace.Engine(namespace.Game_type.SMALL, namespace.Color.RED);
let p1 = new RestWebServicePlayer(namespace.Color.RED, namespace.Color.YELLOW, e, 'min_max', 'localhost', '3000');
let p2 = new ai.Generic.RandomPlayer(namespace.Color.YELLOW, namespace.Color.RED, e);

const start = new Promise((resolve, reject) => {
    p1.start(resolve, reject);
});

const p2_play = (finish) => {
    const move = p2.move();

    e.move(move);

    console.log("P2", move.to_string());
    console.log(e.to_string());

    const move_promise = new Promise((resolve, reject) => {
        p1.move(resolve, reject, move);
    });

    move_promise.then(() => {
        if (!e.is_finished()) {
            if (e.current_color() === p1.color()) {
                p1_play(finish);
            } else {
                p2_play(finish);
            }
        } else {
            finish();
        }
    }).catch((error) => {
        console.log(error);
    });
};

const p1_play = (finish) => {
    const move_promise = new Promise((resolve, reject) => {
        p1.move(resolve, reject);
    });

    move_promise.then((data) => {
        if (Array.isArray(data)) {
            data.forEach((m) => {
                let move = e.build_move();

                move.from_object(m);
                console.log("P1", move.to_string());

                e.move(move);
                console.log(e.to_string());
            });
        } else {
            let move = e.build_move();

            move.from_object(data);
            console.log("P1", move.to_string());

            e.move(move);
            console.log(e.to_string());
        }
        if (!e.is_finished()) {
            if (e.current_color() === p1.color()) {
                p1_play(finish);
            } else {
                p2_play(finish);
            }
        } else {
            finish();
        }
    }).catch((error) => {
        console.log(error);
    });
};

start.then(() => {
    p1_play(() => {
        console.log("Winner is " + namespace.Color.to_string(e.winner_is()));
        p1.close();
    });
}).catch((error) => {
    console.log(error);
});
