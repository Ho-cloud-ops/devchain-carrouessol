const { Blockchain, Block } = require('../src/blockchain');
const out = (k, v) => console.log(k.padEnd(62), v);
// 1. chaîne saine + minage
const c = new Blockchain({ difficulty: 3 });
for (let i = 0; i < 3; i++) c.addBlock({ type: 'PROJECT', n: i });
out('1. chaîne de 4 blocs valide', c.validate().valid);
// 2. falsification de données
const t = JSON.parse(JSON.stringify(c.chain)); t[1].data.n = 99;
out('2. donnée modifiée détectée', !Blockchain.validateBlocks(t.map(b => new Block(b)), 3).valid);
// 3. falsification + re-minage du bloc modifié (attaquant) : les blocs suivants cassent-ils ?
const t2 = c.chain.map(b => new Block({ ...b })); t2[1].data = { type: 'PROJECT', n: 99 }; t2[1].hash = undefined; t2[1] = new Block({ ...t2[1], hash: undefined }).mine(3);
out('3. bloc modifié puis re-miné : suite cassée (previousHash)', !Blockchain.validateBlocks(t2, 3).valid);
// 4. attaquant re-mine TOUTE la suite (réécriture de l'histoire)
let r = c.chain.map(b => new Block({ ...b })); r[1] = new Block({ ...r[1], data: { type: 'PROJECT', n: 99 }, hash: undefined, nonce: 0 }).mine(3);
for (let i = 2; i < r.length; i++) r[i] = new Block({ ...r[i], previousHash: r[i - 1].hash, hash: undefined, nonce: 0 }).mine(3);
out('4. historique entièrement ré-miné accepté comme valide', Blockchain.validateBlocks(r, 3).valid);
// 5. règle de la chaîne la plus longue
const a = new Blockchain({ difficulty: 3 }); const b = new Blockchain({ difficulty: 3 });
a.addBlock({ type: 'PROJECT', x: 1 }); b.addBlock({ type: 'PROJECT', x: 2 }); b.addBlock({ type: 'PROJECT', x: 3 });
out('5. nœud A adopte la chaîne plus longue de B', a.replaceChain(JSON.parse(JSON.stringify(b.chain))).ok);
// 6. fork de même longueur : pas de changement
const a2 = new Blockchain({ difficulty: 3 }), b2 = new Blockchain({ difficulty: 3 });
a2.addBlock({ type: 'PROJECT', x: 1 }); b2.addBlock({ type: 'PROJECT', x: 2 });
out('6. fork de même longueur : on garde la sienne', !a2.replaceChain(JSON.parse(JSON.stringify(b2.chain))).ok);
// 7. faux propriétaire : un bloc valide au sens PoW avec owner:"bob" est-il accepté ? (aucune signature)
const f = new Blockchain({ difficulty: 3 });
const fake = new Block({ index: 1, timestamp: new Date().toISOString(), data: { type: 'PROJECT', owner: 'bob', name: 'faux', files: [] }, previousHash: f.latest.hash }).mine(3);
out('7. bloc avec owner usurpé ("bob") accepté par le réseau', f.receiveBlock(JSON.parse(JSON.stringify(fake))) === 'added');
// 8. timestamp falsifié (an 2099 / 1970) accepté ?
const f2 = new Blockchain({ difficulty: 3 });
const old = new Block({ index: 1, timestamp: '1970-01-01T00:00:00.000Z', data: { type: 'PROJECT' }, previousHash: f2.latest.hash }).mine(3);
const fut = new Block({ index: 2, timestamp: '2099-01-01T00:00:00.000Z', data: { type: 'PROJECT' }, previousHash: old.hash }).mine(3);
out('8. timestamps 1970 puis 2099 acceptés', f2.receiveBlock(old) === 'added' && f2.receiveBlock(fut) === 'added');
// 9. données arbitraires énormes / sans schéma
const big = new Blockchain({ difficulty: 3 });
const junk = new Block({ index: 1, timestamp: new Date().toISOString(), data: { blob: 'x'.repeat(5e6) }, previousHash: big.latest.hash }).mine(3);
out('9. bloc de 5 Mo sans schéma accepté par un voisin', big.receiveBlock(JSON.parse(JSON.stringify(junk))) === 'added');
// 10. vitesse de minage
for (const d of [3, 4, 5]) { const x = new Blockchain({ difficulty: d }); const t0 = Date.now(); x.addBlock({ type: 'PROJECT' }); out(`10. minage difficulté ${d}`, (Date.now() - t0) + ' ms'); }
// 11. ordre des clés JSON
const k1 = new Block({ index: 1, timestamp: 't', data: { a: 1, b: 2 }, previousHash: 'p' }), k2 = new Block({ index: 1, timestamp: 't', data: { b: 2, a: 1 }, previousHash: 'p' });
out('11. même contenu, clés dans un autre ordre = même hash', k1.hash === k2.hash);
// 12. concaténation sans séparateur
const s1 = new Block({ index: 1, timestamp: '23', data: 'x', previousHash: 'p', nonce: 0 }), s2 = new Block({ index: 12, timestamp: '3', data: 'x', previousHash: 'p', nonce: 0 });
out('12. (index 1, ts "23") et (index 12, ts "3") donnent le même hash', s1.computeHash() === s2.computeHash());
