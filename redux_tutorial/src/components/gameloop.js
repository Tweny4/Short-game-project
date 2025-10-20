import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const GameLoop = () => {
  const dispatch = useDispatch();
  const attack = useSelector(state => state.player.attack);
  const x = useSelector(state => state.player.x);
  const y = useSelector(state => state.player.y);
  const dir = useSelector(state => state.player.playerDir);

  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({
      type: 'TICK',
      payload: {
        player: { x, y },
        attack: attack ? { x, y, dir } : null
      }
    });
    }, 500); // adjust this interval to your game's pace

    return () => clearInterval(interval);
  }, [dispatch, attack, x, y, dir]);

  return null;
};

export default GameLoop;
