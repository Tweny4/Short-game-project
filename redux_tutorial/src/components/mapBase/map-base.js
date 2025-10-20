import React, { useRef, useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { SOLIDS_MATRIX } from '../../constants/constants';
import { getViewport } from '../../utils/utils';
import './map-base.css';

const VIEWPORT_SIZE = 10;
const TILE_SIZE = 50;
const FRAME_COUNT = 10;
const FRAME_DURATION = 100;
const ATTACK_DURATION = FRAME_COUNT * FRAME_DURATION;

const MapBase = ({ x, y, attack, playerDir, dispatch, npcs }) => {
  const [frame, setFrame] = useState(0);
  const [animType, setAnimType] = useState('idle');
  const [facingLeft, setFacingLeft] = useState(false);


  const { startRow, startCol } = getViewport(x, y, VIEWPORT_SIZE, SOLIDS_MATRIX.length);

  const slashSoundRef = useRef(null);

  useEffect(() => {
    slashSoundRef.current = new Audio('slash.mp3');
    slashSoundRef.current.volume = 0.5;
  }, []);

  useEffect(() => {
    ['idle', 'walk', 'attack'].forEach((type) => {
      for (let i = 0; i < FRAME_COUNT; i++) {
        const img = new Image();
        img.src = `png/${type}/${i}.png`;
      }
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setFrame(prev => (prev + 1) % FRAME_COUNT);
    }, FRAME_DURATION);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (attack) {
      setAnimType('attack');

      if (slashSoundRef.current) {
        slashSoundRef.current.currentTime = 0;
        slashSoundRef.current.play().catch(e => console.warn('Sound play failed:', e));
      }

      dispatch({
        type: 'TICK',
        payload: {
          attack: {
            x,
            y,
            dir: playerDir
          }
        }
      });

      const timeout = setTimeout(() => {
        dispatch({ type: 'ATTACK_END' });
        setAnimType('idle');
      }, ATTACK_DURATION);

      return () => clearTimeout(timeout);
    }
  }, [attack, dispatch, x, y, playerDir]);

  useEffect(() => {
    setAnimType('walk');
    const timeout = setTimeout(() => setAnimType('idle'), 200);
    return () => clearTimeout(timeout);
  }, [x, y]);

  useEffect(() => {
    if (playerDir === 'LEFT') {
      setFacingLeft(true);
    } else if (playerDir === 'RIGHT') {
      setFacingLeft(false);
    }
  }, [playerDir]);

  let attackTranslateX = null, attackTranslateY = null;
  if (attack) {
    let attackX = attack.x;
    let attackY = attack.y;
    switch (attack.dir) {
      case 'UP': attackY -= 1; break;
      case 'DOWN': attackY += 1; break;
      case 'LEFT': attackX -= 1; break;
      case 'RIGHT': attackX += 1; break;
      default: break;
    }
    attackTranslateX = attackX * TILE_SIZE;
    attackTranslateY = attackY * TILE_SIZE;
  }

  const playerSprite = `png/${animType}/${frame}.png`;

  return (
    <div
      className="map-container"
      style={{
        width: TILE_SIZE * VIEWPORT_SIZE,
        height: TILE_SIZE * VIEWPORT_SIZE
      }}
    >
      <div
        className="map-grid"
        style={{
          transform: `translate(${-startCol * TILE_SIZE}px, ${-startRow * TILE_SIZE}px)`
        }}
      >
        {Array.from({ length: SOLIDS_MATRIX.length }).flatMap((_, rowIndex) =>
          Array.from({ length: SOLIDS_MATRIX[0].length }).map((_, colIndex) => {
            const tileValue = SOLIDS_MATRIX[rowIndex][colIndex];
            let tileClass = 'map-cell';
            if (tileValue === 1) tileClass = 'tree-cell';
            else if (tileValue === 2) tileClass = 'rock-cell';
            else if (tileValue === 3) tileClass = 'lake-cell';

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={tileClass}
                style={{
                  gridRowStart: rowIndex + 1,
                  gridColumnStart: colIndex + 1
                }}
              ></div>
            );
          })
        )}

        {npcs.map((npc) => (
          <div
            key={npc.id}
            className="npc-cell"
            style={{
              transform: `translate(${npc.x * TILE_SIZE}px, ${npc.y * TILE_SIZE}px)`
            }}
          >
            <div className="npc-health-bar">
              <div
                className="npc-health-fill"
                style={{ width: `${npc.health}%` }}
              ></div>
            </div>
          </div>
        ))}

        <div
          className="player-cell"
          style={{
            transform: `translate(${x * TILE_SIZE}px, ${y * TILE_SIZE}px) scaleX(${facingLeft ? -1 : 1})`
          }}
        >
          <img src={playerSprite} alt="player" draggable="false" />
        </div>

        {attack && (
  <div
    className="attack-line"
    style={{
      gridRowStart: attackTranslateY / TILE_SIZE + 1,
      gridColumnStart: attackTranslateX / TILE_SIZE + 1
    }}
  />
)}
      </div>
    </div>
  );
};

const mapStateToProps = (state) => ({
  x: state.player.x,
  y: state.player.y,
  playerDir: state.player.playerDir,
  attack: state.player.attack,
  npcs: state.npcs
});

export default connect(mapStateToProps)(MapBase);
