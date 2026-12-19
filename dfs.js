// Setiap indeks dalam daftar tetangga menunjuk ke ID akun asli dari SNAP.
const DEMO_IDS = [2, 6, 11, 14, 17, 19, 20, 28, 41, 44, 89, 95, 175, 227];

function readNetwork(text) {
  const graph = new Map();
  for (const row of text.trim().split(/\r?\n/)) {
    const [a, b] = row.split(/\s+/).map(Number);
    if (!graph.has(a)) graph.set(a, []);
    if (!graph.has(b)) graph.set(b, []);
    graph.get(a).push(b);
    graph.get(b).push(a);
  }
  for (const neighbors of graph.values()) neighbors.sort((a, b) => a - b);
  return graph;
}

function inducedGraph(network, ids) {
  const chosen = new Set(ids);
  const graph = new Map();
  let entries = 0;
  for (const id of ids) {
    const neighbors = network.get(id).filter(other => chosen.has(other));
    graph.set(id, neighbors);
    entries += neighbors.length;
  }
  return { graph, edges: entries / 2 };
}

// nextIndex menyimpan posisi tetangga yang akan diperiksa setelah kembali.
function dfsIterative(graph, start, target, onStep) {
  const visited = new Set([start]);
  const stack = [{ id: start, nextIndex: 0 }];
  let checks = 0;
  onStep?.('masuk', start, 1, checks);
  while (stack.length) {
    const top = stack[stack.length - 1];
    if (top.id === target) {
      return { path: stack.map(frame => frame.id), visited, checks };
    }
    const neighbors = graph.get(top.id);
    if (top.nextIndex === neighbors.length) {
      onStep?.('kembali', top.id, stack.length, checks);
      stack.pop();
      continue;
    }
    const next = neighbors[top.nextIndex++];
    checks++;
    if (visited.has(next)) continue;
    visited.add(next);
    stack.push({ id: next, nextIndex: 0 });
    onStep?.('masuk', next, stack.length, checks);
  }
  return { path: [], visited, checks };
}

// Setiap pemanggilan visit menyimpan posisi loop-nya sendiri di call stack.
function dfsRecursive(graph, start, target, onStep) {
  const visited = new Set();
  const path = [];
  let checks = 0;
  function visit(id) {
    visited.add(id);
    path.push(id);
    onStep?.('masuk', id, path.length, checks);
    if (id === target) return true;
    for (const next of graph.get(id)) {
      checks++;
      if (!visited.has(next) && visit(next)) return true;
    }
    onStep?.('kembali', id, path.length, checks);
    path.pop();
    return false;
  }
  visit(start);
  return { path, visited, checks };
}
