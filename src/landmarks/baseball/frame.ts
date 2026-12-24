import './frame.css';

/** The screen while somebody is at bat: nothing on it but the game. Call it with true at the start and with false at the end. */
export const frame = (on: boolean) => { document.body.classList.toggle('atbat', on); if (!on) own(false); };
/** Through the batter's own eyes a pitch is on its way: the panel stands where bat and ball are going to meet, so it steps aside. */
export const own = (on: boolean) => { document.body.classList.toggle('eyes', on); };
