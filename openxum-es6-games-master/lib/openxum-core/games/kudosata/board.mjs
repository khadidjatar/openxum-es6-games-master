import Color from './color.mjs';
import BoardSize from './game_type.mjs';
import Direction from './direction.mjs';
import Disjoint_set from './disjoint_set.mjs';
import Triangle_type from "./triangle_type.mjs";
import utils from "./utils.mjs";

class Board {
    constructor(size = BoardSize.LARGE) {
        this._size = size;
        this._triangles = new Map();
        this._valid_triangle_ids = new Set();
        this._red_territories = new Disjoint_set();
        this._yellow_territories = new Disjoint_set();
        this._initialize_valid_triangles();
    }

    /**
     * Creates a clone of the given Board instance.
     * @param {Board} other - The Board instance to clone.
     */
    clone(other)
    {
        this._size = other._size;
        this._triangles = new Map(other._triangles);
        this._valid_triangle_ids = new Set(other._valid_triangle_ids);
        this._red_territories = new Disjoint_set();
        this._yellow_territories = new Disjoint_set();
        this._red_territories.clone(other._red_territories);
        this._yellow_territories.clone(other._yellow_territories);
    }

    /**
     * Checks if the current Board instance is equal to another.
     * @param {Board} other - The Board instance to compare with.
     * @return {boolean} - True if the instances are equal, false otherwise.
     */
    equals(other)
    {
        if (this._size !== other._size) { return false; }
        if (this._triangles.size !== other._triangles.size) { return false; }
        if (this._valid_triangle_ids.size !== other._valid_triangle_ids.size) { return false; }
        if (!this._red_territories.equals(other._red_territories)) { return false; }
        if (!this._yellow_territories.equals(other._yellow_territories)) { return false; }

        for (const [key, value] of this._triangles.entries()) {
            if (!other._triangles.has(key) || !other._triangles.get(key) === value) { return false; }
        }

        return true;
    }

    /**
     * Checks if the given id is a valid triangle ID and is empty.
     * @param {{coord: {x: number, y: number}, direction: number}|string} id - The triangle ID to check.
     * @return {boolean} - True if the triangle ID is empty, false otherwise.
     */
    is_empty(id)
    {
        const idStr = typeof id === 'string' ? id : utils.triangle_id_to_string(id);
        return !this._is_valid_triangle(idStr) || !this._triangles.has(idStr);
    }

    /**
     * Returns the list of empty triangle IDs.
     * @return {string[]} - An array of empty triangle IDs.
     */
    get_empty_triangle_ids()
    {
        const empty_triangle_ids = [];
        for (const id of this._valid_triangle_ids) { if (this.is_empty(id)) { empty_triangle_ids.push(id); } }
        return empty_triangle_ids;
    }

    /**
     * Returns the list of all triangle.
     * @returns {string[]} - An array of all triangle.
     */
    get_triangles() { return Array.from(this._triangles.values()); }

    /**
     * Checks if a triangle can be placed on a specified position.
     * @param {{coord: {x: number, y: number}, direction: number}|string} id - The triangle ID to check.
     * @param {number} color - The color of the triangle.
     * @param {number} type - The type of the triangle.
     * @param {boolean} ignore_star_check - Whether to ignore the star triangle check.
     * @return {boolean} - True if the triangle can be placed, false otherwise.
     */
    is_valid_to_place(id, color, type, ignore_star_check=false)
    {
        const idStr = typeof id === 'string' ? id : utils.triangle_id_to_string(id);
        if (!this.is_empty(idStr)) { return false; }

        const territories = color === Color.RED ? this._red_territories : this._yellow_territories;

        if (!ignore_star_check){
            for (const adjID of this.get_adjacent_triangles(idStr)) {
                if (!this.is_empty(adjID) && this.get_triangle_color(adjID) === color && territories.has_star_triangle(adjID)) {
                    return false;
                }
            }
        }

        return true;
    }

    /**
     * Places a triangle on the board.
     * @param {{coord: {x: number, y: number}, direction: number}|string} id - The triangle ID to place.
     * @param {number} color - The color of the triangle.
     * @param {number} type - The type of the triangle.
     * @param {boolean} ignore_star_check - Whether to ignore the star triangle check.
     * @return {boolean} - True if the triangle was placed successfully, false otherwise.
     */
    place_triangle(id, color, type, ignore_star_check=false)
    {
        const idStr = typeof id === 'string' ? id : utils.triangle_id_to_string(id);
        const idObj = typeof id === 'string' ? utils.triangle_id_from_string(id) : id;

        if (!this.is_valid_to_place(idStr, color, type, ignore_star_check)) { return false; }

        this._triangles.set(idStr, utils.triangle_to_string(utils.makeTriangleWithId(idObj, color, type)));

        const territories = color === Color.RED ? this._red_territories : this._yellow_territories;
        territories.make_set(idStr, type === Triangle_type.STAR);

        for (const adjID of this.get_adjacent_triangles(idStr)) {
            if (!this.is_empty(adjID) && this.get_triangle_color(adjID) === color) {
                territories.union_sets(idStr, adjID);
            }
        }
        return true;
    }

    /**
     * Returns the color of the triangle with the given ID.
     * @param {{coord: {x: number, y: number}, direction: number}|string} id - The triangle ID to check.
     * @returns {number}
     */
    get_triangle_color(id) {
        const idStr = typeof id === 'string' ? id : utils.triangle_id_to_string(id);
        return this._triangles.has(idStr) ? utils.triangle_from_string(this._triangles.get(idStr)).color : Color.NONE;
    }

    /**
     * Returns the type of the triangle with the given ID.
     * @param {{coord: {x: number, y: number}, direction: number}|string} id - The triangle ID to check.
     * @returns {number}
     */
    get_triangle_type(id) {
        const idStr = typeof id === 'string' ? id : utils.triangle_id_to_string(id);
        return this._triangles.has(idStr) ? utils.triangle_from_string(this._triangles.get(idStr)).type : Triangle_type.UNDEFINED;
    }

    /**
     * Returns the list of adjacent triangles for the given triangle ID.
     * @param {{coord: {x: number, y: number}, direction: number}|string} id - The triangle ID to check.
     * @param {boolean} removeInvalid - Whether to remove invalid triangles from the list.
     * @return {string[]} - An array of adjacent triangle IDs.
     */
    get_adjacent_triangles(id, removeInvalid = true) {
        const adj = [];
        const idObj = typeof id === 'string' ? utils.triangle_id_from_string(id) : id;
        const x = idObj.coord.x;
        const y = idObj.coord.y;
        const direction = idObj.direction;
        const type = this.get_triangle_type(id);

        if (direction === Direction.NORTH) {
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y, Direction.WEST)));
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y, Direction.EAST)));
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y - 1, Direction.SOUTH)));
        } else if (direction === Direction.SOUTH) {
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y, Direction.WEST)));
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y, Direction.EAST)));
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y + 1, Direction.NORTH)));
        } else if (direction === Direction.EAST) {
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y, Direction.NORTH)));
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y, Direction.SOUTH)));
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x + 1, y, Direction.WEST)));
        } else if (direction === Direction.WEST) {
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y, Direction.NORTH)));
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x, y, Direction.SOUTH)));
            adj.push(utils.triangle_id_to_string(utils.make_triangle_id(x - 1, y, Direction.EAST)));
        }

        if (type === Triangle_type.CONNECT_L || type === Triangle_type.CONNECT_R) {
            let id1, id2, id3, id4, id5, id6;
            if ((type === Triangle_type.CONNECT_R && direction === Direction.NORTH) || (type === Triangle_type.CONNECT_L && direction === Direction.WEST)) {
                id1 = utils.make_triangle_id(x, y-1, Direction.SOUTH);
                id2 = utils.make_triangle_id(x, y-1, Direction.WEST);
                id3 = utils.make_triangle_id(x-1, y-1, Direction.EAST);
                id4 = utils.make_triangle_id(x-1, y-1, Direction.SOUTH);
                id5 = utils.make_triangle_id(x-1, y, Direction.NORTH);
                id6 = utils.make_triangle_id(x-1, y, Direction.EAST);
            } else if ((type === Triangle_type.CONNECT_R && direction === Direction.WEST) || (type === Triangle_type.CONNECT_L && direction === Direction.SOUTH)) {
                id1 = utils.make_triangle_id(x-1, y, Direction.EAST);
                id2 = utils.make_triangle_id(x-1, y, Direction.SOUTH);
                id3 = utils.make_triangle_id(x-1, y+1, Direction.NORTH);
                id4 = utils.make_triangle_id(x-1, y+1, Direction.EAST);
                id5 = utils.make_triangle_id(x, y+1, Direction.WEST);
                id6 = utils.make_triangle_id(x, y+1, Direction.NORTH);
            } else if ((type === Triangle_type.CONNECT_R && direction === Direction.SOUTH) || (type === Triangle_type.CONNECT_L && direction === Direction.EAST)) {
                id1 = utils.make_triangle_id(x, y+1, Direction.NORTH);
                id2 = utils.make_triangle_id(x, y+1, Direction.WEST);
                id3 = utils.make_triangle_id(x+1, y+1, Direction.EAST);
                id4 = utils.make_triangle_id(x+1, y+1, Direction.NORTH);
                id5 = utils.make_triangle_id(x+1, y, Direction.SOUTH);
                id6 = utils.make_triangle_id(x+1, y, Direction.WEST);
            } else if ((type === Triangle_type.CONNECT_R && direction === Direction.EAST) || (type === Triangle_type.CONNECT_L && direction === Direction.NORTH)) {
                id1 = utils.make_triangle_id(x+1, y, Direction.WEST);
                id2 = utils.make_triangle_id(x+1, y, Direction.NORTH);
                id3 = utils.make_triangle_id(x+1, y-1, Direction.SOUTH);
                id4 = utils.make_triangle_id(x+1, y-1, Direction.WEST);
                id5 = utils.make_triangle_id(x, y-1, Direction.EAST);
                id6 = utils.make_triangle_id(x, y-1, Direction.NORTH);
            }
            if (this.get_triangle_type(id1) === Triangle_type.CONNECT_L) { adj.push(utils.triangle_id_to_string(id1)); }
            if (this.get_triangle_type(id2) === Triangle_type.CONNECT_R) { adj.push(utils.triangle_id_to_string(id2)); }
            if (this.get_triangle_type(id3) === Triangle_type.CONNECT_L) { adj.push(utils.triangle_id_to_string(id3)); }
            if (this.get_triangle_type(id4) === Triangle_type.CONNECT_R) { adj.push(utils.triangle_id_to_string(id4)); }
            if (this.get_triangle_type(id5) === Triangle_type.CONNECT_L) { adj.push(utils.triangle_id_to_string(id5)); }
            if (this.get_triangle_type(id6) === Triangle_type.CONNECT_R) { adj.push(utils.triangle_id_to_string(id6)); }
        }

        return removeInvalid ? adj.filter(t => this._is_valid_triangle(t)) : adj;
    }

    /**
     * Checks if the given territory is encircled.
     * @param {string[]} territory - The territory to check.
     * @return {boolean} - True if the territory is encircled, false otherwise.
     */
    is_territory_encircled(territory) {
        if (territory.some(id => this.get_triangle_type(id) === Triangle_type.STAR)) { return false; }
        return territory.every(id => this.get_adjacent_triangles(id).every(adj => !this.is_empty(adj)));
    }

    /**
     * Calculates the encircling power of a territory.
     * @param {string[]} territory - The territory to check.
     * @param {number} opposing_color - The color of the opposing player.
     * @return {number} - The encircling power of the territory.
     */
    calculate_encircling_power(territory, opposing_color)
    {
        const encircling_territories_roots = new Set();
        const territories = opposing_color === Color.RED ? this._red_territories : this._yellow_territories;

        for (const triangle_id of territory)
        {
            for (const adjacent of this.get_adjacent_triangles(triangle_id))
            {
                if (!this.is_empty(adjacent) && this.get_triangle_color(adjacent) === opposing_color)
                {
                    encircling_territories_roots.add(territories.find(adjacent));
                }
            }
        }

        let encircling_power = 0;
        for (const root of encircling_territories_roots) { encircling_power += territories.size(root); }
        return encircling_power;
    }

    /**
     * Checks if the placed triangle captures any territories.
     * @param {{coord: {x: number, y: number}, direction: number}|string} placed_triangle_id - The triangle ID of the placed triangle.
     * @return {void}
     */
    check_captures(placed_triangle_id) {
        const placed_color = this.get_triangle_color(placed_triangle_id);
        const opposing_color = placed_color === Color.RED ? Color.YELLOW : Color.RED;
        const opposing_territories = opposing_color === Color.RED ? this._red_territories : this._yellow_territories;

        const territories_to_capture = [];
        for (const root of opposing_territories.get_all_roots())
        {
            if (opposing_territories.has_star_triangle(root)) { continue; }
            const territory = opposing_territories.get_set(root);
            if (this.is_territory_encircled(territory))
            {
                const territory_size = opposing_territories.size(root);
                if (this.calculate_encircling_power(territory, placed_color) > territory_size) { territories_to_capture.push(root); }
            }
        }

        territories_to_capture.forEach(root => this.capture_territory(root, placed_color));
    }

    /**
     * Captures the territory of the given root triangle and changes its color.
     * @param {string} territory_root - The root triangle ID of the territory to capture.
     * @param {number} new_color - The color to change the captured territory to.
     * @return {void}
     */
    capture_territory(territory_root, new_color)
    {
        const old_color = this.get_triangle_color(territory_root);
        const old_territories = old_color === Color.RED ? this._red_territories : this._yellow_territories;
        const new_territories = new_color === Color.RED ? this._red_territories : this._yellow_territories;
        const triangles_to_capture = old_territories.get_set(territory_root);

        triangles_to_capture.forEach(id => {
            const triangle = utils.makeTriangleWithId(utils.triangle_id_from_string(id), new_color, Triangle_type.NORMAL);
            this._triangles.set(id, utils.triangle_to_string(triangle));
            new_territories.make_set(id, false);
        });

        triangles_to_capture.forEach(id => old_territories.remove_set(id))

        triangles_to_capture.forEach(id => {
            for (const adj of this.get_adjacent_triangles(id)) {
                if (!this.is_empty(adj) && this.get_triangle_color(adj) === new_color) {
                    new_territories.union_sets(id, adj);
                }
            }
        });

        // TODO: Check for cascading captures
    }

    /**
     * Calculates the power of a player based on their territories.
     * @param {number} color - The color of the player.
     * @return {number} - The power of the player.
     */
    calculate_player_power(color)
    {
        const territories = color === Color.RED ? this._red_territories : this._yellow_territories;
        let total_power = 0;
        const processed_roots = new Set();

        for (const [id, _] of this._triangles)
        {
            if (this.get_triangle_color(id) === color)
            {
                const root = territories.find(id);
                if (!processed_roots.has(root))
                {
                    const size = territories.size(root);
                    if (size > 1) { total_power += size; }
                    processed_roots.add(root);
                }
            }
        }
        return total_power;
    }

    /**
     * Returns the string representation of the board.
     * @returns {string} - The string representation of the board.
     */
    toString()
    {
        let str = "Board :\n";
        for (const [_, triangle] of this._triangles) { str += triangle.toString() + " \n"; }
        return str;
    }

    /**
     * Parses a string representation of the board and places the triangles on it.
     * @param {string} str - The string representation of the board.
     * @return {void}
     */
    from_string(str)
    {
        const lines = str.split('\n');
        for (const line of lines)
        {
            if (line.trim() === "" || line.includes("Board")) { continue; }
            const triangle = utils.triangle_from_string(line);
            this.place_triangle(triangle.id, triangle.color, triangle.type, true);
        }
    }

    _initialize_valid_triangles()
    {
        const mod = this._size / 3;
        for (let i = 0; i < this._size; i++)
        {
            for (let j = 0; j < this._size; j++)
            {
                if ((i < mod && j < mod && i + j < mod) || (i >= 2 * mod && j >= 2 * mod && i + j >= (this._size === 3 ? 4 : this._size === 6 ? 9 : 14)) ||
                    (i < mod && j >= 2 * mod && i + j >= 2 * mod + 2 * i) || (i >= 2 * mod && j < mod && i + j >= 2 * mod + 2 * j)) { continue; }
                this._valid_triangle_ids.add(utils.triangle_id_to_string(utils.make_triangle_id(i, j, Direction.NORTH)));
                this._valid_triangle_ids.add(utils.triangle_id_to_string(utils.make_triangle_id(i, j, Direction.SOUTH)));
                this._valid_triangle_ids.add(utils.triangle_id_to_string(utils.make_triangle_id(i, j, Direction.EAST)));
                this._valid_triangle_ids.add(utils.triangle_id_to_string(utils.make_triangle_id(i, j, Direction.WEST)));
            }
        }

        let additional_triangles = [];
        for (let id of this._valid_triangle_ids)
        {
            for (let adjID of this.get_adjacent_triangles(id, false))
            {
                const adjIDObj = utils.triangle_id_from_string(adjID);
                if (adjIDObj.coord.x < 0 || adjIDObj.coord.y < 0 || adjIDObj.coord.x >= this._size || adjIDObj.coord.y >= this._size) { continue; }
                if (this._valid_triangle_ids.has(adjID)) { continue; }
                additional_triangles.push(utils.triangle_id_to_string(adjIDObj));
            }
        }

        additional_triangles.forEach(id => this._valid_triangle_ids.add(id));
    }

    /**
     * Checks if the given triangle ID is valid.
     * @param {{coord: {x: number, y: number}, direction: number}|string} triangle_id - The triangle ID to check.
     * @return {boolean} - True if the triangle ID is valid, false otherwise.
     */
    _is_valid_triangle(triangle_id)
    {
        const idStr = typeof triangle_id === 'string' ? triangle_id : utils.triangle_id_to_string(triangle_id);
        return this._valid_triangle_ids.has(idStr);
    }
}

export default Board;