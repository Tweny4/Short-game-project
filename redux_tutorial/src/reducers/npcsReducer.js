import { generateInitialNPCS } from '../utils/utils';
import { SOLIDS_MATRIX } from '../constants/constants';

const initialState = generateInitialNPCS({
  staticCount: 10,
  movingCount: 10,
  avoid: [{ x: 0, y: 0 }]
});

const MAP_WIDTH = SOLIDS_MATRIX[0].length;
const MAP_HEIGHT = SOLIDS_MATRIX.length;

const npcsReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'TICK': {
      const attack = action.payload?.attack;
      const player = action.payload?.player;

      const updatedNPCs = state.map((npc, _, allNPCs) => {
        let updated = { ...npc };

        // NPC movement
        if (npc.type === 'moving') {
          let targetX = npc.x;
          let targetY = npc.y;

          if (player) {
            const dx = player.x - npc.x;
            const dy = player.y - npc.y;
            const manhattanDistance = Math.abs(dx) + Math.abs(dy);

            if (manhattanDistance <= 5) {
              // Move toward the player (chasing logic)
              if (Math.abs(dx) > Math.abs(dy)) {
                targetX += dx > 0 ? 1 : -1;
              } else if (dy !== 0) {
                targetY += dy > 0 ? 1 : -1;
              }
            } else {
              // Move randomly if player not in range
              const direction = ['UP', 'DOWN', 'LEFT', 'RIGHT'][Math.floor(Math.random() * 4)];
              switch (direction) {
                case 'UP': targetY--; break;
                case 'DOWN': targetY++; break;
                case 'LEFT': targetX--; break;
                case 'RIGHT': targetX++; break;
              }
            }
          }

          // Collision checks
          const hitsSolid = SOLIDS_MATRIX[targetY]?.[targetX] !== 0;
          const hitsPlayer = player && player.x === targetX && player.y === targetY;
          const hitsOtherNPC = allNPCs.some(other =>
            other.id !== npc.id && other.x === targetX && other.y === targetY
          );

          const inBounds = (
            targetX >= 0 && targetX < MAP_WIDTH &&
            targetY >= 0 && targetY < MAP_HEIGHT &&
            !hitsSolid && !hitsPlayer && !hitsOtherNPC
          );

          if (inBounds) {
            updated.x = targetX;
            updated.y = targetY;
          }
        }

        // Attack logic
        if (attack) {
          let attackX = attack.x;
          let attackY = attack.y;

          switch (attack.dir) {
            case 'UP': attackY--; break;
            case 'DOWN': attackY++; break;
            case 'LEFT': attackX--; break;
            case 'RIGHT': attackX++; break;
          }

          if (updated.x === attackX && updated.y === attackY && updated.health > 0) {
            updated.health = Math.max(0, updated.health - 10);
          }
        }

        return updated;
      });

      return updatedNPCs.filter(npc => npc.health > 0);
    }

    default:
      return state;
  }
};

export default npcsReducer;
