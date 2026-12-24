(() => { const W = sim.world, hide = (o) => { o.visible = false; Object.defineProperty(o, 'visible', { get: () => false, set() {} }); }; hide(W.trees.root); for (const c of W.cars) hide(c.root); })()
