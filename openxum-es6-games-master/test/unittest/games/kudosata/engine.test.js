require = require('esm')(module, { mode: "auto", cjs: true });

const OpenXum = require('../../../../lib/openxum-core/').default;

describe('Engine', () => {
    test('operator== and operator!=', () => {
        const engine1 = new OpenXum.Kudosata.Engine();
        const engine2 = new OpenXum.Kudosata.Engine();
        const engine3 = new OpenXum.Kudosata.Engine(OpenXum.Kudosata.Game_type.LARGE, OpenXum.Kudosata.Color.YELLOW);

        expect(engine1.equals(engine2)).toBe(true);
        expect(engine1.equals(engine3)).toBe(false);
    });

    test('clone', () => {
        const engine1 = new OpenXum.Kudosata.Engine(OpenXum.Kudosata.Game_type.SMALL, 1);
        const engine2 = engine1.clone();
        expect(engine1.equals(engine2)).toBe(true);
    });

    test('hash', () => {
        const engine1 = new OpenXum.Kudosata.Engine(6, OpenXum.Kudosata.Color.RED);
        const engine2 = new OpenXum.Kudosata.Engine(6, OpenXum.Kudosata.Color.RED);
        const engine3 = new OpenXum.Kudosata.Engine(6, OpenXum.Kudosata.Color.YELLOW);

        const hash1 = engine1.hash();
        const hash2 = engine2.hash();
        const hash3 = engine3.hash();

        expect(hash1).toBe(hash2);
        expect(hash1).not.toBe(hash3);
        expect(hash2).not.toBe(hash3);
    });

    test('move', () => {
        const engine = new OpenXum.Kudosata.Engine(OpenXum.Kudosata.Game_type.MEDIUM);
        const decision = { color: OpenXum.Kudosata.Color.RED, type: OpenXum.Kudosata.Triangle_type.NORMAL, triangle_id: OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.SOUTH) };
        const move = new OpenXum.Kudosata.Move(decision.type, decision.color, decision.triangle_id);
        engine.move(move);

        const ref_board = new OpenXum.Kudosata.Board(OpenXum.Kudosata.Game_type.MEDIUM);
        ref_board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.SOUTH), OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);

        expect(engine._board.equals(ref_board)).toBe(true);
        expect(engine._triangle_count.get(OpenXum.Kudosata.Color.RED).get(OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(31);
        expect(engine._triangle_count.get(OpenXum.Kudosata.Color.YELLOW).get(OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(32);
        expect(engine.current_color()).toBe(OpenXum.Kudosata.Color.YELLOW);
    });

    test('to_string', () => {
        const engine = new OpenXum.Kudosata.Engine(OpenXum.Kudosata.Game_type.MEDIUM, OpenXum.Kudosata.Color.RED);
        const decision = { color: OpenXum.Kudosata.Color.RED, type: OpenXum.Kudosata.Triangle_type.NORMAL, triangle_id: OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.SOUTH) };
        const move = new OpenXum.Kudosata.Move(decision.type, decision.color, decision.triangle_id);
        engine.move(move);

        const str = engine.to_string();
        const expected_str = "Engine state:\n" +
            "Current color: YELLOW\n" +
            "Phase: PLACE_TRIANGLE\n" +
            "Move count: 1\n" +
            "Winner color: NONE\n" +
            "Board size: MEDIUM\n" +
            "Triangle(TriangleId(SquareCoord(3, 3), SOUTH), RED, NORMAL)";

        expect(str).toBe(expected_str);
    });

    test('parse', () => {
        const engine = new OpenXum.Kudosata.Engine();
        const str = "Engine state:\n" +
            "Current color: YELLOW\n" +
            "Move count: 10\n" +
            "Winner color: NONE\n" +
            "Phase: PLACE_TRIANGLE\n" +
            "Board size: MEDIUM\n" +
            "Triangle(TriangleId(SquareCoord(3, 3), SOUTH), RED, NORMAL)";

        engine.parse(str);

        expect(engine.current_color()).toBe(OpenXum.Kudosata.Color.YELLOW);
        expect(engine._move_count).toBe(10);
        expect(engine.winner_is()).toBe(OpenXum.Kudosata.Color.NONE);
        expect(engine._triangle_count.get(OpenXum.Kudosata.Color.RED).get(OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(31);
        expect(engine._triangle_count.get(OpenXum.Kudosata.Color.YELLOW).get(OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(32);
        expect(engine._board.is_empty(OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.SOUTH))).toBe(false);
        expect(engine._board.is_empty(OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.NORTH))).toBe(true);
    });

    test('get_possible_move_list', () => {
        const engine = new OpenXum.Kudosata.Engine(OpenXum.Kudosata.Game_type.MEDIUM, OpenXum.Kudosata.Color.RED);
        const moves = engine.get_possible_move_list();
        expect(moves.length).toBe(448);
    });
});