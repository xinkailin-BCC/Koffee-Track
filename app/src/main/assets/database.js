/* A single IndexedDB snapshot keeps each save atomic and keeps data on-device. */
const Store = (() => {
  let db, pending = Promise.resolve();
  const empty = () => ({ format: 'koffee-track', schema: 1, coffees: [], recipes: [], brews: [], templates: [] });
  function validate(x) {
    if (!x || x.format !== 'koffee-track' || x.schema !== 1 || !['coffees','recipes','brews','templates'].every(k => Array.isArray(x[k]))) return false;
    const str = x => typeof x === 'string';
    const finite = x => typeof x === 'number' && Number.isFinite(x);
    const goodRecipe = r => r && str(r.id) && str(r.name) && str(r.method) && finite(r.dose) && r.dose > 0 && finite(r.water) && r.water > 0 && finite(r.temp) && (r.source === undefined || str(r.source)) && Array.isArray(r.pours) && r.pours.length > 0 && r.pours.length <= 20 && r.pours.some(p => p.water > 0) && r.pours.every(p => finite(p.water) && p.water >= 0 && finite(p.seconds) && p.seconds > 0 && (p.instruction === undefined || str(p.instruction)) && (p.water > 0 || !!p.instruction?.trim()));
    return (x.hiddenBuiltinIds === undefined || (Array.isArray(x.hiddenBuiltinIds) && x.hiddenBuiltinIds.every(str))) && (x.caffeineIntakes === undefined || (Array.isArray(x.caffeineIntakes) && x.caffeineIntakes.every(i => i && str(i.id) && str(i.title) && str(i.date) && finite(i.mg) && i.mg >= 0))) && x.coffees.every(c => c && str(c.id) && str(c.name) && str(c.origin) && str(c.roaster) && Array.isArray(c.notes) && c.notes.every(str) && Array.isArray(c.bags) && c.bags.every(b => b && finite(b.remaining) && b.remaining >= 0)) &&
      x.recipes.every(r => goodRecipe(r) && str(r.coffeeId)) && x.templates.every(goodRecipe) &&
      x.brews.every(b => b && str(b.id) && str(b.coffeeId) && str(b.date) && str(b.recipeName) && str(b.method) && finite(b.dose) && finite(b.water) && finite(b.temp) && finite(b.duration));
  }
  async function open() {
    db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('koffee-track-data', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('documents');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('Database blocked by another app window'));
    });
    const data = await new Promise((resolve, reject) => {
      const tx = db.transaction('documents', 'readonly'); const req = tx.objectStore('documents').get('main');
      req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
    });
    if (data === undefined) return empty();
    if (!validate(data)) throw new Error('Stored data uses an unsupported format');
    return data;
  }
  function save(data) {
    if (!validate(data)) return Promise.reject(new Error('Invalid data'));
    const snapshot = JSON.parse(JSON.stringify(data));
    const job = pending.catch(() => {}).then(() => new Promise((resolve, reject) => {
      const tx = db.transaction('documents','readwrite');
      tx.objectStore('documents').put(snapshot,'main');
      tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error || new Error('Save aborted'));
    }));
    pending = job; return job;
  }
  return {open, save, validate, empty};
})();
