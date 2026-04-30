import OpenXum from '../../openxum/index.mjs';
import Board from "./board.mjs";
import Color, {color_to_string, parse_color} from "./color.mjs";
import Game_type, {game_type_to_string, parse_game_type} from "./game_type.mjs";
import Phase, {parse_phase, phase_to_string} from "./phase.mjs";
import Triangle_type from "./triangle_type.mjs";
import Move from "./move.mjs";
import utils from "./utils.mjs";

class Engine extends OpenXum.Engine {
    /**
     * Kudosata engine
     * @param {number} type - Type of the game (Game_type)
     * @param {number} color - Color of the player (Color)
     */
    constructor(type=Game_type.MEDIUM, color=Color.RED) {
        super();
        this._size = type;
        this._current_color = color;
        this._phase = Phase.PLACE_TRIANGLE;
        this._move_count = 0;
        this._winner_color = Color.NONE;
        this._board = new Board(this._size);
        this._triangle_count = new Map();
        this._end_turn_callback = null;
        this.initialize_triangle_count();
    }

    /** Override */
    clone() {
        const new_engine = new Engine(this._size, this._current_color);
        new_engine._phase = this._phase;
        new_engine._move_count = this._move_count;
        new_engine._winner_color = this._winner_color;
        new_engine._board.clone(this._board);
        new_engine._triangle_count = new Map(this._triangle_count);

        return new_engine;
    }

    equals(other) {
        if (this._current_color !== other._current_color) { return false; }
        if (this._phase !== other._phase) { return false; }
        if (this._size !== other._size) { return false; }
        if (this._winner_color !== other._winner_color) { return false; }
        if (this._move_count !== other._move_count) { return false; }
        if (!this._board.equals(other._board)) { return false; }
        if (this._triangle_count.size !== other._triangle_count.size) { return false; }
        for (const [key] of this._triangle_count.entries()) {
            if (!other._triangle_count.has(key)) { return false; }
            if (this._triangle_count.get(key).size !== other._triangle_count.get(key).size) { return false; }
            for (const [k] of this._triangle_count.get(key).entries()) {
                if (this._triangle_count.get(key).get(k) !== other._triangle_count.get(key).get(k)) { return false; }
            }
        }
        return true;
    }

    hash() {
        let hash_str = `${this._current_color}${this._size}${this._phase}${this._move_count}`;
        for (const triangle of this._board.get_triangles()) { hash_str += triangle; }
        return hash_str;
    }

    get_board() { return this._board; }

    get_triangle_count() {
        const counts = new Map();
        for (const [color, types] of this._triangle_count.entries()) {
            counts.set(color, new Map());
            for (const [type, count] of types.entries()) {
                counts.get(color).set(type, count);
            }
        }
        return counts;
    }

    /** Override */
    build_move() { return new Move(); }

    /** Override */
    current_color() { return this._current_color; }

    /** Override */
    get_name() { return 'kudosata'; }

    get_type() { return this._size; }

    /** Override */
    get_possible_move_list() {
        const moves = [];
        for (const triangle of this._board.get_empty_triangle_ids()) {
            if (this._board.is_empty(triangle) && this._board.is_valid_to_place(triangle, this._current_color, Triangle_type.NORMAL)) {
                if (this._triangle_count.get(this._current_color).get(Triangle_type.NORMAL) > 0) {
                    moves.push(new Move(Triangle_type.NORMAL, this._current_color, triangle));
                }
                if (this._triangle_count.get(this._current_color).get(Triangle_type.STAR) > 0) {
                    moves.push(new Move(Triangle_type.STAR, this._current_color, triangle));
                }
            }
            if (this._board.is_empty(triangle) && this._board.is_valid_to_place(triangle, this._current_color, Triangle_type.CONNECT_L)) {
                if (this._triangle_count.get(this._current_color).get(Triangle_type.CONNECT_L) > 0) {
                    moves.push(new Move(Triangle_type.CONNECT_L, this._current_color, triangle));
                }
            }
            if (this._board.is_empty(triangle) && this._board.is_valid_to_place(triangle, this._current_color, Triangle_type.CONNECT_R)) {
                if (this._triangle_count.get(this._current_color).get(Triangle_type.CONNECT_R) > 0) {
                    moves.push(new Move(Triangle_type.CONNECT_R, this._current_color, triangle));
                }
            }
        }
        return moves;
    }

    /** Override */
    is_finished() { return this._phase === Phase.FINISH; }

    /** Override */
    move(move) {
        if (move.color !== this._current_color) { throw new Error("Invalid move color"); }
        const triangle_count = this._triangle_count.get(move.color).get(move.type);
        if (triangle_count <= 0) { throw new Error("Not enough triangles of type " + move.type + " to play"); }
        if (this._board.place_triangle(move.to, move.color, move.type)) {
            const counts = this._triangle_count.get(move.color);
            counts.set(move.type, counts.get(move.type) - 1);
            this._board.check_captures(move.to);
        }
        else { throw new Error("Invalid move"); }

        this._current_color = this._current_color === Color.RED ? Color.YELLOW : Color.RED;
        this._move_count++;
        if (this._end_turn_callback) {
            this._end_turn_callback(this._current_color);
        }

        const counts = this._triangle_count.get(this._current_color);
        if (counts.get(Triangle_type.NORMAL) === 0 &&
            counts.get(Triangle_type.STAR) === 0 &&
            counts.get(Triangle_type.CONNECT_L) === 0 &&
            counts.get(Triangle_type.CONNECT_R) === 0) {
            this._phase = Phase.FINISH;

            const red_power = this._board.calculatePlayerPower(Color.RED);
            const yellow_power = this._board.calculatePlayerPower(Color.YELLOW);

            console.log(`end game - Red: ${red_power}, Yellow: ${yellow_power}`);

            if (red_power > yellow_power) {
                this._winner_color = Color.RED;
            } else if (yellow_power > red_power) {
                this._winner_color = Color.YELLOW;
            } else {
                this._winner_color = Color.NONE;
            }
        }
    }

    /** Override */
    to_string() {
        let str = "Engine state:\n";
        str += `Current color: ${color_to_string(this._current_color)}\n`;
        str += `Phase: ${phase_to_string(this._phase)}\n`;
        str += `Move count: ${this._move_count}\n`;
        str += `Winner color: ${color_to_string(this._winner_color)}\n`;
        str += `Board size: ${game_type_to_string(this._size)}\n`;
        for (const triangle of this._board.get_triangles()) {
            str += triangle.toString();
        }
        return str;
    }

    /** Override */
    parse(str) {
        this.initialize_triangle_count();
        const lines = str.split('\n');
        for (const line of lines) {
            if (line.includes("Current color:")) {
                const color_str = line.split(":")[1].trim();
                this._current_color = parse_color(color_str);
            }
            else if (line.includes("Phase:")) {
                const phase_str = line.split(":")[1].trim();
                this._phase = parse_phase(phase_str);
            }
            else if (line.includes("Board size:")) {
                const size_str = line.split(":")[1].trim();
                this._size = parse_game_type(size_str);
                this._board = new Board(this._size);
            }
            else if (line.includes("Move count:")) {
                const move_count_str = line.split(":")[1].trim();
                this._move_count = parseInt(move_count_str);
            }
            else if (line.includes("Winner color:")) {
                const winner_color_str = line.split(":")[1].trim();
                this._winner_color = parse_color(winner_color_str);
            }
            else if (line.includes("Triangle")) {
                const triangle = utils.triangle_from_string(line);
                this._board.place_triangle(triangle.id, triangle.color, triangle.type, true);
                const counts = this._triangle_count.get(triangle.color);
                counts.set(triangle.type, counts.get(triangle.type) - 1);
            }
        }
    }

    /** Override */ // TEST
    reset() {
        this._current_color = Color.RED;
        this._phase = Phase.PLACE_TRIANGLE;
        this._move_count = 0;
        this._winner_color = Color.NONE;
        this._board = new Board(this._size);
        this.initialize_triangle_count();
    }

    /** Override */
    winner_is() {
        return this._winner_color;
    }

    initialize_triangle_count() {
        this._triangle_count.clear();
        switch (this._size) {
            case Game_type.SMALL:
                this._triangle_count.set(Color.RED, new Map([
                    [Triangle_type.NORMAL, 7],
                    [Triangle_type.STAR, 1],
                    [Triangle_type.CONNECT_L, 1],
                    [Triangle_type.CONNECT_R, 1]
                ]));
                this._triangle_count.set(Color.YELLOW, new Map([
                    [Triangle_type.NORMAL, 7],
                    [Triangle_type.STAR, 1],
                    [Triangle_type.CONNECT_L, 1],
                    [Triangle_type.CONNECT_R, 1]
                ]));
                break;
            case Game_type.MEDIUM:
                this._triangle_count.set(Color.RED, new Map([
                    [Triangle_type.NORMAL, 32],
                    [Triangle_type.STAR, 2],
                    [Triangle_type.CONNECT_L, 3],
                    [Triangle_type.CONNECT_R, 3]
                ]));
                this._triangle_count.set(Color.YELLOW, new Map([
                    [Triangle_type.NORMAL, 32],
                    [Triangle_type.STAR, 2],
                    [Triangle_type.CONNECT_L, 3],
                    [Triangle_type.CONNECT_R, 3]
                ]));
                break;
            case Game_type.LARGE:
                this._triangle_count.set(Color.RED, new Map([
                    [Triangle_type.NORMAL, 84],
                    [Triangle_type.STAR, 4],
                    [Triangle_type.CONNECT_L, 6],
                    [Triangle_type.CONNECT_R, 6]
                ]));
                this._triangle_count.set(Color.YELLOW, new Map([
                    [Triangle_type.NORMAL, 84],
                    [Triangle_type.STAR, 4],
                    [Triangle_type.CONNECT_L, 6],
                    [Triangle_type.CONNECT_R, 6]
                ]));
                break;
            default:
                throw new Error("Invalid board size : " + this._size);
        }
    }
}

export default Engine;
