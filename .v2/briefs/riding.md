# Builder "riding": people on vehicles, and vehicles in motion

After the new body and walking engine are in (`src/anim/*`, `.v2/reports/figure.md`, `.v2/reports/moves.md`: read them and use their tools). Movement is the weakest part of V1. You do everything that has to do with riding.

- **Bike**: feet on turning pedals at a believable pace for the gear, knees and hips working, the trunk rocking slightly, standing up on the pedals to sprint and uphill, coasting with level pedals, leaning into curves, looking where one goes, a foot on the ground when standing, a hop with body language. Kick stand when parked. Skid.
- **Scooter** (push or electric: look at the model), **moped**, **cab, bus, hot dog car** (seen through the windows: hands turn the wheel, head looks into the curve), **jet ski** (standing in chop, crouched at speed), **boat** (one hand on the wheel, the other on the throttle, knees soft in the waves, sitting or standing), **swan** (pedalling, relaxed, silly), **hoverboard** (surf stance, weight shifts, arms balance),
  **jetpack** (with "figure": trailing legs, braking, landing run), **helicopter**, **the hidden goat** (see hunt/goat.ts), **the L car**, **plane** (stick and pedals) if merged.
- **Getting on and off**: a quick believable move for each (0.4 to 0.9 s, never in the way of the controls: the player keeps control, the figure catches up): swing a leg over the bike, step into the boat, climb behind the wheel with an opening door. When a vehicle is called up out of nothing it appears with a small effect that fits.
- **The vehicles themselves**: wheels that turn at the right speed and steer, suspension that dips when braking and rolls in curves, chain and cranks, spinning propellers, rotor blur, wake and spray that fit (the builder "race" does boats' physics and wake), brake lights, blinkers, exhaust in the cold, doors that open, a bell that is rung with a thumb.
- **Passengers and drivers of the traffic**: someone sits in every car near the player.
- First person on each vehicle: hands and arms where they belong, moving; nothing cut open by the camera.
Prove it with strips for each vehicle: start, ride, curve left and right, brake, stop, get on, get off; pictures in the browser; numbers (hands within 2 cm of the grips, feet within 2 cm of the pedals at all times).
