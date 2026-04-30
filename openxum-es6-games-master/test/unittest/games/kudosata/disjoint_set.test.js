require = require('esm')(module, { mode: "auto", cjs: true });

const OpenXum = require('../../../../lib/openxum-core/').default;

describe('DisjointSet: operator== and operator!=', () => {
    let ds1 = new OpenXum.Kudosata.Disjoint_set();
    let ds2 = new OpenXum.Kudosata.Disjoint_set();
    let ds3 = new OpenXum.Kudosata.Disjoint_set();

    ds1.make_set(OpenXum.Kudosata.utils.make_triangle_id(1, 2, OpenXum.Kudosata.Direction.NORTH));
    ds2.make_set(OpenXum.Kudosata.utils.make_triangle_id(1, 2, OpenXum.Kudosata.Direction.NORTH));
    ds3.make_set(OpenXum.Kudosata.utils.make_triangle_id(1, 2, OpenXum.Kudosata.Direction.SOUTH));

    test('operator==', () => {
        expect(ds1.equals(ds2)).toBe(true);
        expect(ds1.equals(ds3)).toBe(false);
    });

    test('operator!=', () => {
        expect(ds1.not_equals(ds3)).toBe(true);
        expect(ds1.not_equals(ds2)).toBe(false);
    });
});

describe('DisjointSet: clone', () => {
    let ds1 = new OpenXum.Kudosata.Disjoint_set();
    let ds2 = new OpenXum.Kudosata.Disjoint_set();

    const id1 = OpenXum.Kudosata.utils.make_triangle_id(1, 2, OpenXum.Kudosata.Direction.NORTH);
    const id2 = OpenXum.Kudosata.utils.make_triangle_id(3, 4, OpenXum.Kudosata.Direction.SOUTH);

    ds1.make_set(OpenXum.Kudosata.utils.make_triangle_id(1, 2, OpenXum.Kudosata.Direction.NORTH));
    ds1.make_set(OpenXum.Kudosata.utils.make_triangle_id(3, 4, OpenXum.Kudosata.Direction.SOUTH), true);
    ds2.clone(ds1);

    test('clone creates a separate instance', () => {
        expect(ds1.equals(ds2)).toBe(true);
        expect(ds1.get_all_roots()).toEqual(ds2.get_all_roots());
        expect(ds1.size(id1)).toBe(ds2.size(id1));
        expect(ds1.size(id2)).toBe(ds2.size(id2));
    });
});

describe('DisjointSet: make_set and find on singleton sets', () => {
    let ds;
    const id1 = OpenXum.Kudosata.utils.make_triangle_id(1, 2, OpenXum.Kudosata.Direction.NORTH);
    const id2 = OpenXum.Kudosata.utils.make_triangle_id(3, 4, OpenXum.Kudosata.Direction.SOUTH);

    ds = new OpenXum.Kudosata.Disjoint_set();
    ds.make_set(id1);
    ds.make_set(id2, true);

    test('each element finds itself', () => {
        expect(ds.find(id1)).toEqual(OpenXum.Kudosata.utils.triangle_id_to_string(id1));
        expect(ds.find(id2)).toEqual(OpenXum.Kudosata.utils.triangle_id_to_string(id2));
    });

    test('size is 1 for each', () => {
        expect(ds.size(id1)).toBe(1);
        expect(ds.size(id2)).toBe(1);
    });

    test('has_star_triangle reflects the flag passed to make_set', () => {
        expect(ds.has_star_triangle(id1)).toBe(false);
        expect(ds.has_star_triangle(id2)).toBe(true);
    });

    test('get_set on a singleton returns exactly that element', () => {
        const s1 = ds.get_set(id1);
        expect(s1).toHaveLength(1);
        expect(s1[0]).toEqual(OpenXum.Kudosata.utils.triangle_id_to_string(id1));

        const s2 = ds.get_set(id2);
        expect(s2).toHaveLength(1);
        expect(s2[0]).toEqual(OpenXum.Kudosata.utils.triangle_id_to_string(id2));
    });

    test('get_all_roots lists both roots', () => {
        const roots = ds.get_all_roots();
        expect(roots).toHaveLength(2);
        expect(roots).toEqual(expect.arrayContaining([OpenXum.Kudosata.utils.triangle_id_to_string(id1), OpenXum.Kudosata.utils.triangle_id_to_string(id2)]));
    });
});

describe('DisjointSet: union_sets merges two sets correctly', () => {
    let ds;
    const id1 = OpenXum.Kudosata.utils.make_triangle_id(1, 2, OpenXum.Kudosata.Direction.NORTH);
    const id2 = OpenXum.Kudosata.utils.make_triangle_id(3, 4, OpenXum.Kudosata.Direction.SOUTH);
    const id3 = OpenXum.Kudosata.utils.make_triangle_id(5, 6, OpenXum.Kudosata.Direction.EAST);
    const id4 = OpenXum.Kudosata.utils.make_triangle_id(7, 8, OpenXum.Kudosata.Direction.WEST);

    ds = new OpenXum.Kudosata.Disjoint_set();
    ds.make_set(id1);
    ds.make_set(id2, true);
    ds.make_set(id3);
    ds.make_set(id4, true);
    ds.union_sets(id1, id2);
    ds.union_sets(id3, id4);

    test('find returns same representative for each merged pair', () => {
        const res1 = ds.find(id1);
        expect(ds.find(id2)).toEqual(res1);

        const res2 = ds.find(id3);
        expect(ds.find(id4)).toEqual(res2);

        expect(res1).not.toEqual(res2);
    });

    test('size reflects the combined sizes', () => {
        [id1, id2, id3, id4].forEach(id => {
            expect(ds.size(id)).toBe(2);
        });
    });

    test('has_star_triangle is true if any member had a star', () => {
        expect(ds.has_star_triangle(id2)).toBe(true);
        expect(ds.has_star_triangle(id3)).toBe(true);
    });

    test('get_set returns exactly the two members', () => {
        const set1 = ds.get_set(id1);
        expect(set1).toHaveLength(2);
        expect(set1).toEqual(expect.arrayContaining([OpenXum.Kudosata.utils.triangle_id_to_string(id1), OpenXum.Kudosata.utils.triangle_id_to_string(id2)]));

        const set2 = ds.get_set(id3);
        expect(set2).toHaveLength(2);
        expect(set2).toEqual(expect.arrayContaining([OpenXum.Kudosata.utils.triangle_id_to_string(id3), OpenXum.Kudosata.utils.triangle_id_to_string(id4)]));
    });

    test('get_all_roots reflects the two remaining roots', () => {
        const roots = ds.get_all_roots();
        expect(roots).toHaveLength(2);
        expect(roots).toEqual(expect.arrayContaining([ds.find(id1), ds.find(id3)]));
    });
});

describe('DisjointSet: chain unions and path compression', () => {
    let ds;
    const id1 = OpenXum.Kudosata.utils.make_triangle_id(1, 2, OpenXum.Kudosata.Direction.NORTH);
    const id2 = OpenXum.Kudosata.utils.make_triangle_id(3, 4, OpenXum.Kudosata.Direction.SOUTH);
    const id3 = OpenXum.Kudosata.utils.make_triangle_id(5, 6, OpenXum.Kudosata.Direction.EAST);
    const id4 = OpenXum.Kudosata.utils.make_triangle_id(7, 8, OpenXum.Kudosata.Direction.WEST);

    ds = new OpenXum.Kudosata.Disjoint_set();
    ds.make_set(id1);
    ds.make_set(id2);
    ds.make_set(id3);
    ds.make_set(id4);
    ds.union_sets(id1, id2);
    ds.union_sets(id2, id3);
    ds.union_sets(id3, id4);

    test('all find after compression point to same root', () => {
        const root = ds.find(id4);
        [id1, id2, id3].forEach(id => {
            expect(ds.find(id)).toEqual(root);
        });
    });

    test('size is 4 for any in the chain', () => {
        [id1, id2, id3, id4].forEach(id => {
            expect(ds.size(id)).toBe(4);
        });
    });

    test('has_star_triangle remains false when none were starred', () => {
        [id1, id2, id3, id4].forEach(id => {
            expect(ds.has_star_triangle(id)).toBe(false);
        });
    });

    test('get_set returns all four elements', () => {
        const s = ds.get_set(id2);
        expect(s).toHaveLength(4);
        expect(s).toEqual(expect.arrayContaining([OpenXum.Kudosata.utils.triangle_id_to_string(id1),
            OpenXum.Kudosata.utils.triangle_id_to_string(id2),
            OpenXum.Kudosata.utils.triangle_id_to_string(id3),
            OpenXum.Kudosata.utils.triangle_id_to_string(id4)]));
    });

    test('get_all_roots returns exactly one root', () => {
        const roots = ds.get_all_roots();
        expect(roots).toEqual([ds.find(id4)]);
    });
});