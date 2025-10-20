import React, { useRef, useEffect } from 'react';
import './arrow-keys.css';
import { connect } from 'react-redux';

function ArrowKeys({ increase_x, increase_y, decrease_x, decrease_y, attack_start }) {
  const lastArrowKeyTimeRef = useRef(0);
  const cooldown = 100;

  useEffect(() => {
    const handleKeyDown = (event) => {
      const now = Date.now();
      if (now - lastArrowKeyTimeRef.current < cooldown) return;

      const key = event.key;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Space'].includes(key)) {
        event.preventDefault(); // prevent scrolling
      }

      switch (key) {
        case 'ArrowUp': decrease_y(); break;
        case 'ArrowDown': increase_y(); break;
        case 'ArrowLeft': decrease_x(); break;
        case 'ArrowRight': increase_x(); break;
        default: return;
      }

      lastArrowKeyTimeRef.current = now;
    };

    const handleKeyUp = (event) => {
      if (event.key === ' ' || event.key === 'Space') {
        event.preventDefault();
        attack_start();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [increase_x, increase_y, decrease_x, decrease_y, attack_start]);

  return (
    <div className="arrow-keys">
      <button onClick={decrease_y} className="key up" tabIndex={-1}>↑</button>
      <div className="row">
        <button onClick={decrease_x} className="key left" tabIndex={-1}>←</button>
        <button onClick={increase_y} className="key down" tabIndex={-1}>↓</button>
        <button onClick={increase_x} className="key right" tabIndex={-1}>→</button>
      </div>
      <div className="arrow-keys">
        <button onClick={attack_start} className="space" tabIndex={-1}>_____</button>
      </div>
    </div>
  );
}

const mapStateToProps = (state) => ({
  x: state.x,
  y: state.y,
  dir: state.playerDir
});

const mapDispatchToProps = (dispatch) => ({
  increase_x: () => dispatch({ type: "INCREASE_X" }),
  decrease_x: () => dispatch({ type: "DECREASE_X" }),
  increase_y: () => dispatch({ type: "INCREASE_Y" }),
  decrease_y: () => dispatch({ type: "DECREASE_Y" }),
  attack_start: () => dispatch({ type: "ATTACK_START" })
});

export default connect(mapStateToProps, mapDispatchToProps)(ArrowKeys);
