import { UNCLICKABLE_CELL_IDS } from '../board/boardRooms';

export default function findPath(startBox, targetBox, allBoxes, blockedBoxIds = new Set()) {
    if (!startBox || !targetBox) return [];
    if (startBox.id === targetBox.id) return [startBox];

    const boxByCoord = new Map();
    allBoxes.forEach((b) => boxByCoord.set(`${b.x},${b.y}`, b));

    const queue = [];
    const parentMap = new Map();
    const visited = new Set();

    const startingRoom = startBox.room;
    if (startingRoom) {
        const doors = allBoxes.filter(
            (b) => b.type === 'DOOR' && b.room === startingRoom && !blockedBoxIds.has(b.id)
        );
        for (const door of doors) {
            const doorKey = `${door.x},${door.y}`;
            visited.add(doorKey);
            parentMap.set(doorKey, null);
            queue.push(door);
        }
    } else {
        const startKey = `${startBox.x},${startBox.y}`;
        visited.add(startKey);
        queue.push(startBox);
    }

    const deltas = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
    ];

    while (queue.length > 0) {
        const current = queue.shift();
        const currentKey = `${current.x},${current.y}`;

        if (current.id === targetBox.id || (targetBox.room && current.room === targetBox.room)) {
            const path = [];
            let currKey = currentKey;
            while (currKey) {
                const b = boxByCoord.get(currKey);
                if (b) path.unshift(b);
                currKey = parentMap.get(currKey);
            }
            if (!startingRoom && path[0]?.id !== startBox.id) {
                path.unshift(startBox);
            }
            if (path[path.length - 1]?.id !== targetBox.id) {
                path.push(targetBox);
            }
            return path;
        }

        for (const [dx, dy] of deltas) {
            const nx = current.x + dx;
            const ny = current.y + dy;
            const neighbor = boxByCoord.get(`${nx},${ny}`);
            if (!neighbor) continue;

            const nKey = `${nx},${ny}`;
            if (visited.has(nKey)) continue;
            if (neighbor.type === 'OUT_OF_BOUNDS') continue;
            if (blockedBoxIds.has(neighbor.id)) continue;

            const seqId = ny * 21 + nx + 1;
            if (UNCLICKABLE_CELL_IDS.has(seqId) || UNCLICKABLE_CELL_IDS.has(neighbor.id)) continue;

            if (startingRoom && neighbor.room === startingRoom) continue;

            if (neighbor.type === 'ROOM') {
                if (current.type === 'DOOR' && current.room === neighbor.room) {
                    visited.add(nKey);
                    parentMap.set(nKey, currentKey);
                    queue.push(neighbor);
                }
                continue;
            }

            visited.add(nKey);
            parentMap.set(nKey, currentKey);
            queue.push(neighbor);
        }
    }

    return [startBox, targetBox];
}
