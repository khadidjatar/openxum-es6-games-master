import utils from "./utils.mjs";

class DisjointSet
{
    constructor()
    {
        this._parent = new Map();
        this._rank = new Map();
        this._size = new Map();
        this._has_star_triangle = new Map();
    }

    /**
     * Creates a clone of the given DisjointSet instance.
     * @param {DisjointSet} other - The DisjointSet instance to clone.
     */
    clone(other){
        this._parent = new Map(other._parent);
        this._rank = new Map(other._rank);
        this._size = new Map(other._size);
        this._has_star_triangle = new Map(other._has_star_triangle);
    }

    /**
     * Checks if the current DisjointSet instance is equal to another.
     * @param {DisjointSet} other - The DisjointSet instance to compare with.
     * @returns {boolean} - True if the instances are equal, false otherwise.
     */
    equals(other){
        if (this._parent.size !== other._parent.size) { return false; }
        if (this._rank.size !== other._rank.size) { return false; }
        if (this._size.size !== other._size.size) { return false; }
        if (this._has_star_triangle.size !== other._has_star_triangle.size) { return false; }

        for (const [key, value] of this._parent.entries()) {
            if (!other._parent.has(key) || other._parent.get(key) !== value) { return false; }
        }
        for (const [key, value] of this._rank.entries()) {
            if (!other._rank.has(key) || other._rank.get(key) !== value) { return false; }
        }
        for (const [key, value] of this._size.entries()) {
            if (!other._size.has(key) || other._size.get(key) !== value) { return false; }
        }
        for (const [key, value] of this._has_star_triangle.entries()) {
            if (!other._has_star_triangle.has(key) || other._has_star_triangle.get(key) !== value) { return false; }
        }


        return true;
    }

    /**
     * Checks if the current DisjointSet instance is not equal to another.
     * @param {DisjointSet} other - The DisjointSet instance to compare with.
     * @returns {boolean} - True if the instances are not equal, false otherwise.
     */
    not_equals(other){ return !this.equals(other); }

    /**
     * Creates a new set with the given triangle_id.
     * @param {{coord: {x: number, y: number}, direction: number}|string} triangle_id - The triangle ID to create a set for.
     * @param {boolean} hasStarTriangle - Indicates if the set has a star triangle.
     * @returns {void}
     */
    make_set(triangle_id, hasStarTriangle = false)
    {
        const idStr = typeof triangle_id === "string" ? triangle_id : utils.triangle_id_to_string(triangle_id);
        if (!this._parent.has(idStr)) {
            this._parent.set(idStr, idStr);
            this._rank.set(idStr, 0);
            this._size.set(idStr, 1);
            this._has_star_triangle.set(idStr, hasStarTriangle);
        }
    }

    /**
     * Finds the root of the set containing the given triangle_id.
     * @param {{coord: {x: number, y: number}, direction: number}|string} id - The triangle ID to find the root for.
     * @returns {string|null} - The root of the set or null if not found.
     */
    find(id)
    {
        const idStr = typeof id === "string" ? id : utils.triangle_id_to_string(id);
        if (!this._parent.has(idStr)) { return null; }

        const parentStr = this._parent.get(idStr);

        if (parentStr !== idStr) {
            const root = this.find(this._parent.get(idStr));
            this._parent.set(idStr, root);
            return root;
        }

        return this._parent.get(idStr);
    }

    /**
     * Unions the sets containing the two given triangle_ids.
     * @param {{coord: {x: number, y: number}, direction: number}|string} triangle_id1 - The first triangle ID.
     * @param {{coord: {x: number, y: number}, direction: number}|string} triangle_id2 - The second triangle ID.
     * @returns {void}
     */
    union_sets(triangle_id1, triangle_id2)
    {
        const root1 = this.find(triangle_id1);
        const root2 = this.find(triangle_id2);
        if (root1 === root2) { return; }

        const rank1 = this._rank.get(root1);
        const rank2 = this._rank.get(root2);
        const size1 = this._size.get(root1);
        const size2 = this._size.get(root2);
        const hasStarTriangle1 = this._has_star_triangle.get(root1);
        const hasStarTriangle2 = this._has_star_triangle.get(root2);

        if (rank1 < rank2) {
            this._parent.set(root1, root2);
            this._size.set(root2, size1 + size2);
            this._size.delete(root1);
            this._has_star_triangle.set(root2, hasStarTriangle1 || hasStarTriangle2);
        } else if (rank1 > rank2) {
            this._parent.set(root2, root1);
            this._size.set(root1, size1 + size2);
            this._size.delete(root2);
            this._has_star_triangle.set(root1, hasStarTriangle1 || hasStarTriangle2);
        } else {
            this._parent.set(root2, root1);
            this._rank.set(root1, rank1 + 1);
            this._size.set(root1, size1 + size2);
            this._size.delete(root2);
            this._has_star_triangle.set(root1, hasStarTriangle1 || hasStarTriangle2);
        }
    }

    /**
     * Returns the size of the set containing the given triangle_id.
     * @param {{coord: {x: number, y: number}, direction: number}|string} triangle_id - The triangle ID to get the size for.
     * @returns {number} - The size of the set.
     */
    size(triangle_id)
    {
        const root = this.find(triangle_id);
        if (!root) { return 0; }
        return this._size.get(root);
    }

    /**
     * Checks if the set containing the given triangle_id has a star triangle.
     * @param {{coord: {x: number, y: number}, direction: number}|string} triangle_id - The triangle ID to check.
     * @returns {boolean} - True if the set has a star triangle, false otherwise.
     */
    has_star_triangle(triangle_id)
    {
        const root = this.find(triangle_id);
        if (!root) { return false; }
        return this._has_star_triangle.get(root);
    }

    /**
     * Returns the set containing the given triangle_id.
     * @param {{coord: {x: number, y: number}, direction: number}|string} triangleId - The triangle ID to get the set for.
     * @returns {string[]} - An array of triangle IDs in the set.
     */
    get_set(triangleId)
    {
        const root = this.find(triangleId);
        if (!root) { return []; }

        const set = [];
        for (const [key] of this._parent) { if (this.find(key) === root) { set.push(key); } }
        return set;
    }

    /**
     * Returns all the roots in the disjoint set.
     * @returns {string[]} - An array of triangle IDs representing the roots.
     */
    get_all_roots()
    {
        const roots = new Set();
        for (const [key] of this._parent) {
            try {
                const root = this.find(key);
                if (root) { roots.add(root); }
            }
            catch (e) { console.error(`Error finding root for key ${key}:`, e); }
        }
        return Array.from(roots);
    }

    /**
     * Remove a triangle ID from the disjoint set.
     * @param {{coord: {x: number, y: number}, direction: number}|string} triangle_id - The triangle ID to remove the set for.
     * @returns {void}
     */
    remove_set(triangle_id)
    {
        const idStr = typeof triangle_id === "string" ? triangle_id : utils.triangle_id_to_string(triangle_id);
        if (!this._parent.has(idStr)) { return; }

        const root = this.find(idStr);
        this._parent.delete(idStr);
        this._rank.delete(idStr);
        this._size.delete(idStr);
        this._has_star_triangle.delete(idStr);

        if (root !== idStr && this._size.has(root)) {
            const currentSize = this._size.get(root);
            if (currentSize > 0) {
                this._size.set(root, currentSize - 1);
            }
        }
    }
}

export default DisjointSet;