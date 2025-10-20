import {SOLIDS_MATRIX} from "../constants/constants";
import {GRID_SIZE} from "../constants/constants";

export function moveIfPossible(x, y, dx, dy, blockedPositions = []) {
  const newX = x + dx;
  const newY = y + dy;

  if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) {
    return [x, y];
  }

  const blockedTiles = [1, 2, 3];
  if (blockedTiles.includes(SOLIDS_MATRIX[newY][newX])) {
    return [x, y];
  }

  const isBlockedByEntity = blockedPositions.some(pos => pos.x === newX && pos.y === newY);
  if (isBlockedByEntity) {
    return [x, y];
  }

  return [newX, newY];
}

/*---------------------------------------------------------------------------------------------------------------------*/

export function getViewport(x, y, viewSize = 10, gridSize = GRID_SIZE) {
  const half = Math.floor(viewSize / 2);

  const startRow = Math.max(0, Math.min(y - half, gridSize - viewSize));
  const startCol = Math.max(0, Math.min(x - half, gridSize - viewSize));

  return { startRow, startCol };
}

/*---------------------------------------------------------------------------------------------------------------------*/

export function generateRandomMap({
  treeClusterCount = 200,
  treeRadius = 1,
  rockProbability = 0.01,
  waterProbability = 0.005
} = {}) {
  const size = 100;
  const matrix = Array.from({ length: size }, () => Array(size).fill(0));

  const inBounds = (x, y) => x >= 0 && y >= 0 && x < size && y < size;
  const isInSafeZone = (x, y) => x >= 0 && y >= 0 && x < 5 && y < 5;

  // 1 = Tree
  for (let i = 0; i < treeClusterCount; i++) {
    const cx = Math.floor(Math.random() * size);
    const cy = Math.floor(Math.random() * size);

    for (let dx = -treeRadius; dx <= treeRadius; dx++) {
      for (let dy = -treeRadius; dy <= treeRadius; dy++) {
        const x = cx + dx;
        const y = cy + dy;

        if (inBounds(x, y) && !isInSafeZone(x, y)) {
          if (Math.abs(dx) + Math.abs(dy) <= treeRadius) {
            matrix[y][x] = 1; // Tree
          }
        }
      }
    }
  }

  // 2 = Rock
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (matrix[y][x] !== 0 || isInSafeZone(x, y)) continue;

      const neighbors = [
        [x - 1, y], [x + 1, y],
        [x, y - 1], [x, y + 1]
      ];
      const hasNearbySolid = neighbors.some(([nx, ny]) =>
        inBounds(nx, ny) && matrix[ny][nx] > 0
      );
      if (!hasNearbySolid && Math.random() < rockProbability) {
        matrix[y][x] = 2; // Rock
      }
    }
  }

  // 3 = Water
  const waterBlobCount = 10;
  const maxBlobSize = 20;

  for (let i = 0; i < waterBlobCount; i++) {
    const startX = Math.floor(Math.random() * size);
    const startY = Math.floor(Math.random() * size);

    if (matrix[startY][startX] !== 0 || isInSafeZone(startX, startY)) continue;

    const blobTiles = [[startX, startY]];
    matrix[startY][startX] = 3;
    let tilesAdded = 1;

    while (tilesAdded < maxBlobSize && blobTiles.length > 0) {
      const [x, y] = blobTiles[Math.floor(Math.random() * blobTiles.length)];

      const directions = [
        [1, 0], [-1, 0],
        [0, 1], [0, -1]
      ];

      for (const [dx, dy] of directions) {
        const nx = x + dx;
        const ny = y + dy;

        if (
          inBounds(nx, ny) &&
          !isInSafeZone(nx, ny) &&
          matrix[ny][nx] === 0 &&
          Math.random() < 0.4
        ) {
          matrix[ny][nx] = 3;
          blobTiles.push([nx, ny]);
          tilesAdded++;

          if (tilesAdded >= maxBlobSize) break;
        }
      }
    }
  }

  return matrix;
}

/*---------------------------------------------------------------------------------------------------------------------*/

export function generateInitialNPCS ({
  staticCount = 20,
  movingCount = 20,
  avoid = []
} = {}) {
  const mapSize = SOLIDS_MATRIX.length;
  const occupied = new Set(avoid.map(({ x, y }) => `${x},${y}`));
  const npcs = [];

  const placeNPC = (type) => {
    let x,y;
    let attempts = 0;
    do {
      x = Math.floor (Math.random() * mapSize);
      y = Math.floor (Math.random() * mapSize);
      attempts++;
    } while (
      SOLIDS_MATRIX[x][y] !==0 ||
      occupied.has(`${x},${y}`) ||
      attempts > 100
    );

    occupied.add(`${x},${y}`);
    return {
      id: crypto.randomUUID?.() ?? `${type}-${Date.now()}-${Math.random()}`,
      type,
      x,
      y,
      health:100
    };
  };

  for (let i=0; i<staticCount; i++) {
    npcs.push(placeNPC('static'));
  }

  for (let i=0; i<movingCount; i++) {
    npcs.push(placeNPC('moving'));
  }

  return npcs;
}