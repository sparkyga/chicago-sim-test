(() => { const W = sim.world, hide = (o) => { o.visible = false; Object.defineProperty(o, 'visible', { get: () => false, set() {} }); }; hide(W.grove.root); for (const c of W.cars) hide(c.root); })()
