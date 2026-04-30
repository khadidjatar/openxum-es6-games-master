require = require('esm')(module, { mode: "auto", cjs: true });

const OpenXum = require('../../../../lib/openxum-core/').default;

describe('Board', () => {
    test('empty on init', () => {
        const board = new OpenXum.Kudosata.Board();
        expect(board.is_empty(OpenXum.Kudosata.utils.make_triangle_id(0, 0, OpenXum.Kudosata.Direction.NORTH))).toBe(true);
        expect(board.is_empty(OpenXum.Kudosata.utils.make_triangle_id(4, 4, OpenXum.Kudosata.Direction.SOUTH))).toBe(true);
    });

    describe('operator==', () => {
        const board1 = new OpenXum.Kudosata.Board();
        const board2 = new OpenXum.Kudosata.Board();
        const board3 = new OpenXum.Kudosata.Board();

        const triangle_id = OpenXum.Kudosata.utils.make_triangle_id(0, 0, OpenXum.Kudosata.Direction.NORTH);

        board1.place_triangle(triangle_id, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);
        board2.place_triangle(triangle_id, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);
        board3.place_triangle(triangle_id, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.STAR);

        test('identical boards are equal', () => {
            expect(board1.equals(board2)).toBe(true);
            expect(board1.equals(board3)).toBe(false);
        });
    });

    test('copy constructor (clone) produces equal board', () => {
        const board1 = new OpenXum.Kudosata.Board();
        const board2 = new OpenXum.Kudosata.Board();
        board1.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(0, 0, OpenXum.Kudosata.Direction.NORTH), OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);
        expect(board1.equals(board2)).toBe(false);
        board2.clone(board1);
        expect(board1.equals(board2)).toBe(true);
    });

    test('Place triangle succeeds and updates state', () => {
        const board = new OpenXum.Kudosata.Board();
        const id = OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.EAST);
        expect(board.place_triangle(id, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(true);
        expect(board.is_empty(id)).toBe(false);
        expect(board.get_triangle_color(id)).toEqual(OpenXum.Kudosata.Color.RED);
        expect(board.get_triangle_type(id)).toEqual(OpenXum.Kudosata.Triangle_type.NORMAL);
    });

    test('Cannot place triangle on occupied cell', () => {
        const board = new OpenXum.Kudosata.Board();
        const id = OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.SOUTH)
        board.place_triangle(id, OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.NORMAL);
        expect(board.place_triangle(id, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(false);
        expect(board.place_triangle(id, OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(false);
    });

    test('Cannot extend a territory with a star triangle', () => {
        const board = new OpenXum.Kudosata.Board();
        const id1 = OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.SOUTH);
        const id2 = OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.EAST);
        board.place_triangle(id1, OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.STAR);
        expect(board.place_triangle(id2, OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(false);
        expect(board.place_triangle(id2, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL)).toBe(true);
    });

    describe('adjacency returns correct neighbors', () => {
        const board = new OpenXum.Kudosata.Board(OpenXum.Kudosata.Game_type.LARGE);

        test('triangle with full neighbors', () => {
            const id = OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.NORTH);
            const neighbors = board.get_adjacent_triangles(id);
            expect(neighbors).toHaveLength(3);
            const n1 = OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.EAST);
            const n2 = OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.WEST);
            const n3 = OpenXum.Kudosata.utils.make_triangle_id(3, 2, OpenXum.Kudosata.Direction.SOUTH);
            expect(neighbors.some(n => n === (OpenXum.Kudosata.utils.triangle_id_to_string(n1)))).toBe(true);
            expect(neighbors.some(n => n === (OpenXum.Kudosata.utils.triangle_id_to_string(n2)))).toBe(true);
            expect(neighbors.some(n => n === (OpenXum.Kudosata.utils.triangle_id_to_string(n3)))).toBe(true);
        });

        test('triangle with partial neighbors', () => {
            const id = OpenXum.Kudosata.utils.make_triangle_id(2, 0, OpenXum.Kudosata.Direction.EAST);
            const neighbors = board.get_adjacent_triangles(id);
            expect(neighbors).toHaveLength(2);
            const n1 = OpenXum.Kudosata.utils.make_triangle_id(2, 0, OpenXum.Kudosata.Direction.SOUTH);
            const n3 = OpenXum.Kudosata.utils.make_triangle_id(3, 0, OpenXum.Kudosata.Direction.WEST);
            expect(neighbors.some(n => n === (OpenXum.Kudosata.utils.triangle_id_to_string(n1)))).toBe(true);
            expect(neighbors.some(n => n === (OpenXum.Kudosata.utils.triangle_id_to_string(n3)))).toBe(true);
            expect(neighbors.some(n => n === (OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(2, 0, OpenXum.Kudosata.Direction.NORTH))))).toBe(false);
        });

        test('Connect neighbors', () => {
            board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(3, 3, OpenXum.Kudosata.Direction.EAST), OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.CONNECT_R);
            board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(4, 2, OpenXum.Kudosata.Direction.SOUTH), OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.CONNECT_L);
            const neighbors = board.get_adjacent_triangles(OpenXum.Kudosata.utils.make_triangle_id(4, 2, OpenXum.Kudosata.Direction.SOUTH));
            expect(neighbors).toHaveLength(4);
            }
        )
    });

    test('Territory encirclement detection and capture', () => {
        const board = new OpenXum.Kudosata.Board();
        // Setup a small enclosure
        const territory = [
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.NORTH)),
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.WEST))
        ];
        territory.forEach(id => board.place_triangle(id, OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.NORMAL));

        // Surround with Red
        const surround = [
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.SOUTH)),
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.EAST)),
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 4, OpenXum.Kudosata.Direction.SOUTH)),
        ];
        surround.forEach(id => board.place_triangle(id, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL));

        // Check encirclement
        expect(board.is_territory_encircled(territory)).toBe(false);

        // Attempt capture
        const captureId = OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(4, 5, OpenXum.Kudosata.Direction.EAST));
        board.place_triangle(captureId, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);

        // Check capture
        expect(board.is_territory_encircled(territory)).toBe(true);
        expect(board.calculate_encircling_power(territory, OpenXum.Kudosata.Color.RED)).toBe(4);
        board.check_captures(captureId);
        expect(board.get_triangle_color(territory[0])).toEqual(OpenXum.Kudosata.Color.RED);
        expect(board.get_triangle_color(territory[1])).toEqual(OpenXum.Kudosata.Color.RED);
    });

    test('Territory with a star triangle cannot be captured', () => {
        const board = new OpenXum.Kudosata.Board();
        // Setup a small enclosure
        const territory = [
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.NORTH)),
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.WEST))
        ];
        board.place_triangle(territory[0], OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.NORMAL);
        board.place_triangle(territory[1], OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.STAR);

        // Surround with Red
        const surround = [
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.SOUTH)),
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.EAST)),
            OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(5, 4, OpenXum.Kudosata.Direction.SOUTH)),
        ];
        surround.forEach(id => board.place_triangle(id, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL));

        // Check encirclement
        expect(board.is_territory_encircled(territory)).toBe(false);

        // Attempt capture
        const captureId = OpenXum.Kudosata.utils.triangle_id_to_string(OpenXum.Kudosata.utils.make_triangle_id(4, 5, OpenXum.Kudosata.Direction.EAST));
        board.place_triangle(captureId, OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);

        // Check capture
        expect(board.is_territory_encircled(territory)).toBe(false);
    });

    test('Calculate player power', () => {
        const board = new OpenXum.Kudosata.Board();
        board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.NORTH), OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);
        board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(4, 4, OpenXum.Kudosata.Direction.SOUTH), OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.NORMAL);
        let redPower = board.calculate_player_power(OpenXum.Kudosata.Color.RED);
        let yellowPower = board.calculate_player_power(OpenXum.Kudosata.Color.YELLOW);
        expect(redPower).toBe(0);
        expect(yellowPower).toBe(0);

        board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(5, 5, OpenXum.Kudosata.Direction.SOUTH), OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);
        board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(4, 4, OpenXum.Kudosata.Direction.WEST), OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.NORMAL);
        redPower = board.calculate_player_power(OpenXum.Kudosata.Color.RED);
        yellowPower = board.calculate_player_power(OpenXum.Kudosata.Color.YELLOW);
        expect(redPower).toBe(0);
        expect(yellowPower).toBe(2);
    });

    test('toString and from string', () => {
        const board = new OpenXum.Kudosata.Board();
        board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.EAST), OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);
        board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.WEST), OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.CONNECT_L);
        board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.NORTH), OpenXum.Kudosata.Color.RED, OpenXum.Kudosata.Triangle_type.NORMAL);
        board.place_triangle(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.SOUTH), OpenXum.Kudosata.Color.YELLOW, OpenXum.Kudosata.Triangle_type.STAR);

        const boardStr = board.toString();
        expect(boardStr).toContain("Board :");
        expect(boardStr).toContain("Triangle(TriangleId(SquareCoord(2, 2), SOUTH), YELLOW, STAR)");
        expect(boardStr).toContain("Triangle(TriangleId(SquareCoord(2, 2), NORTH), RED, NORMAL)");
        expect(boardStr).toContain("Triangle(TriangleId(SquareCoord(2, 2), WEST), YELLOW, CONNECT_L)");
        expect(boardStr).toContain("Triangle(TriangleId(SquareCoord(2, 2), EAST), RED, NORMAL)");

        let str = "Board :\n";
        str += "Triangle(TriangleId(SquareCoord(2, 2), SOUTH), YELLOW, STAR)\n";
        str += "Triangle(TriangleId(SquareCoord(2, 2), NORTH), RED, NORMAL)\n";
        str += "Triangle(TriangleId(SquareCoord(2, 2), WEST), YELLOW, CONNECT_L)\n";
        str += "Triangle(TriangleId(SquareCoord(2, 2), EAST), RED, NORMAL)\n";
        const board2 = new OpenXum.Kudosata.Board()
        board2.from_string(str);
        expect(board2.get_triangle_color(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.EAST))).toEqual(OpenXum.Kudosata.Color.RED);
        expect(board2.get_triangle_color(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.WEST))).toEqual(OpenXum.Kudosata.Color.YELLOW);
        expect(board2.get_triangle_color(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.NORTH))).toEqual(OpenXum.Kudosata.Color.RED);
        expect(board2.get_triangle_color(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.SOUTH))).toEqual(OpenXum.Kudosata.Color.YELLOW);
        expect(board2.get_triangle_type(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.EAST))).toEqual(OpenXum.Kudosata.Triangle_type.NORMAL);
        expect(board2.get_triangle_type(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.WEST))).toEqual(OpenXum.Kudosata.Triangle_type.CONNECT_L);
        expect(board2.get_triangle_type(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.NORTH))).toEqual(OpenXum.Kudosata.Triangle_type.NORMAL);
        expect(board2.get_triangle_type(OpenXum.Kudosata.utils.make_triangle_id(2, 2, OpenXum.Kudosata.Direction.SOUTH))).toEqual(OpenXum.Kudosata.Triangle_type.STAR);
    });
});