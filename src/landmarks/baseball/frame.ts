import './frame.css';

/** The screen while somebody is at bat: nothing on it but the game. Call it with true at the start and with false at the end. */
export const frame = (on: boolean) => { document.body.classList.toggle('atbat', on); };
