import { GRID_SIZE } from "../constants/constants";
import { moveIfPossible } from "../utils/utils";

const initialState = {
  x: 0,
  y: 0,
  playerDir: 'UP',
  attack: null
};

const playerReducer = (state = initialState, action) => {
  const blockedPositions = action.npcs || [];

  switch (action.type) {
    case "INCREASE_X": {
      const [newX, newY] = moveIfPossible(state.x, state.y, 1, 0, blockedPositions);
      return { ...state, x: newX, y: newY, playerDir: 'RIGHT', attack: null };
    }
    case "DECREASE_X": {
      const [newX, newY] = moveIfPossible(state.x, state.y, -1, 0, blockedPositions);
      return { ...state, x: newX, y: newY, playerDir: 'LEFT', attack: null };
    }
    case "INCREASE_Y": {
      const [newX, newY] = moveIfPossible(state.x, state.y, 0, 1, blockedPositions);
      return { ...state, x: newX, y: newY, playerDir: 'DOWN', attack: null };
    }
    case "DECREASE_Y": {
      const [newX, newY] = moveIfPossible(state.x, state.y, 0, -1, blockedPositions);
      return { ...state, x: newX, y: newY, playerDir: 'UP', attack: null };
    }
    case "ATTACK_START": {
      return {
        ...state,
        attack: {
          x: state.x,
          y: state.y,
          dir: state.playerDir
        }
      };
    }
    case "ATTACK_END": {
      return { ...state, attack: null };
    }
    default:
      return state;
  }
};

export default playerReducer;
