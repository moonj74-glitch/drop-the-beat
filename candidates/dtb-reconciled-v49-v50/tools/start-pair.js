// Inlined by the builder and allowed by its exact CSP hash. Never request a
// replacement bundle through v7: its network-first worker would cache it alone.
(async () => {
  const studio = document.documentElement.dataset.module === 'studio';
  const names = ['css/app.css', ...(studio ? ['css/studio.css'] : []), studio ? 'studio.js' : 'app.js'];
  const sw = navigator.serviceWorker;
  const controlled = location.protocol !== 'file:' && sw?.controller;
  const fail = () => {
    document.querySelector('.boot').textContent =
      'The complete game is not available. Close all game and Studio tabs, reconnect and reopen. Saved music has not been changed.';
  };
  try {
    let old;
    if (controlled) {
      const channel = new MessageChannel();
      const generation = await new Promise(resolve => {
        const timer = setTimeout(() => resolve(null), 900);
        channel.port1.onmessage = event => { clearTimeout(timer); resolve(event.data); };
        controlled.postMessage('dtb-generation', [channel.port2]);
      });
      channel.port1.close();
      if (!generation) {
        const legacy = (await caches.keys()).filter(k => /^drop-the-beat-files-v[78]$/.test(k));
        if (legacy.length !== 1) return fail();
        old = legacy[0];
      } else if (generation !== 'GENERATION') return fail();
      sw.register('sw.js').catch(() => {});
    }
    const cache = old ? await caches.open(old) : null;
    const legacy = old && LEGACY[old.slice(-1)];
    // A late v7/v8 keep message can re-fetch the new Studio while Game is
    // opening. Validate both halves before running either. Only undo known
    // release deltas; a second hash check pins every byte of the restored file.
    const content = {};
    if (old) {
      const digest = async text => btoa(String.fromCharCode(...new Uint8Array(
        await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))));
      const repairs = REPAIRS;
      await Promise.all(Object.entries(legacy).map(async ([name,expected])=>{
        const response = await cache.match(name);
        if (!response) throw Error('missing legacy file');
        let text = await response.text();
        const actual = await digest(text);
        if (actual !== expected) {
          const edits = repairs[old.slice(-1)+':'+actual];
          if (!edits) throw Error('unrecognized legacy file');
          const lines = text.split('\n');
          for (const edit of edits) lines.splice(...edit);
          text = lines.join('\n');
          if (await digest(text) !== expected) throw Error('legacy mismatch');
          await cache.put(name,new Response(text,{headers:{'Content-Type':name.endsWith('.js')?'application/javascript':'text/css'}}));
        }
        content[name] = text;
      }));
    }
    for (const name of names) {
      const js = name.endsWith('.js');
      if (old) {
        // Only the exact live files are permitted inline by the CSP.
        const node = document.createElement(js ? 'script' : 'style');
        node.textContent = content[name];
        document.head.append(node);
      } else {
        await new Promise((resolve, reject) => {
          const node = document.createElement(js ? 'script' : 'link');
          if (js) node.src = name;
          else { node.rel = 'stylesheet'; node.href = name; }
          node.onload = resolve;
          node.onerror = reject;
          document.head.append(node);
        });
      }
    }
  } catch { fail(); }
})();
