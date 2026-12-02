import type { Problem, Solution } from "./simplex";
import { solve } from "./simplex";

export interface BBNode {
  id: number;
  parentId: number | null;
  depth: number;
  condition: string;
  problem: Problem;
  solution: Solution | null;
  status: "pending" | "infeasible" | "pruned_bound" | "fractional" | "integer" | "optimal";
  z: number;
  x: number[];
  children: number[];
  branchedOn?: string;
}

export interface BBSolution {
  status: "optimal" | "infeasible" | "unbounded";
  nodes: BBNode[];
  bestNodeId: number | null;
  z: number;
  x: number[];
  iters: number;
}

const isInt = (v: number) => Math.abs(v - Math.round(v)) < 1e-6;

export function solveBB(p: Problem): BBSolution {
  let nodeIdCounter = 0;
  let bestZ = p.sense === "max" ? -Infinity : Infinity;
  let bestNodeId: number | null = null;
  let bestX: number[] = [];

  const nodes: BBNode[] = [];
  const queue: number[] = [];

  // Création du nœud racine
  const root: BBNode = {
    id: nodeIdCounter++,
    parentId: null,
    depth: 0,
    condition: "Problème initial (Relaxation)",
    problem: p,
    solution: null,
    status: "pending",
    z: 0,
    x: [],
    children: [],
  };
  nodes.push(root);
  queue.push(root.id);

  let iters = 0;
  const maxIters = 200; // Sécurité anti-boucle infinie

  while (queue.length > 0 && iters < maxIters) {
    iters++;
    // Exploration en profondeur (LIFO) pour trouver vite une solution entière
    const currentNodeId = queue.pop()!;
    const node = nodes[currentNodeId];

    // Résolution de la relaxation continue
    const sol = solve(node.problem);
    node.solution = sol;

    if (sol.status === "infeasible") {
      node.status = "infeasible";
      continue;
    }

    if (sol.status === "unbounded") {
      // Si la racine est non bornée, le problème entier l'est potentiellement aussi (ou irréalisable)
      return { status: "unbounded", nodes, bestNodeId: null, z: Infinity, x: [], iters };
    }

    node.z = sol.z;
    node.x = [...sol.x];

    // Élagage par borne (Bounding)
    if (p.sense === "max" && node.z <= bestZ + 1e-6) {
      node.status = "pruned_bound";
      continue;
    }
    if (p.sense === "min" && node.z >= bestZ - 1e-6) {
      node.status = "pruned_bound";
      continue;
    }

    // Vérification de l'intégrité
    // On ne vérifie que les variables de décision initiales (p.c.length)
    let allInt = true;
    let branchVarIdx = -1;
    let maxFrac = -1;

    for (let i = 0; i < p.c.length; i++) {
      const val = node.x[i];
      if (!isInt(val)) {
        allInt = false;
        // Stratégie de branchement : on choisit la variable avec la partie fractionnaire la plus proche de 0.5
        const frac = Math.abs(val - Math.round(val));
        const distToHalf = Math.abs(frac - 0.5);
        if (branchVarIdx === -1 || distToHalf < maxFrac) {
          branchVarIdx = i;
          maxFrac = distToHalf;
        }
      }
    }

    if (allInt) {
      // Solution entière trouvée !
      node.status = "integer";
      // Mise à jour de la meilleure borne (BI ou BS)
      if ((p.sense === "max" && node.z > bestZ) || (p.sense === "min" && node.z < bestZ)) {
        bestZ = node.z;
        bestNodeId = node.id;
        bestX = [...node.x];
      }
    } else {
      // Séparation (Branching)
      node.status = "fractional";
      const branchVal = node.x[branchVarIdx];
      const floorVal = Math.floor(branchVal);
      const ceilVal = Math.ceil(branchVal);
      
      const varName = `x${branchVarIdx + 1}`; // Note : simplification pour affichage (sous-indices gérés dans l'UI)
      node.branchedOn = varName;

      // Sous-problème 1 : x <= floor
      const p1: Problem = {
        sense: p.sense,
        c: [...p.c],
        cons: [
          ...node.problem.cons,
          { a: p.c.map((_, idx) => (idx === branchVarIdx ? 1 : 0)), op: "<=", b: floorVal }
        ]
      };
      
      // Sous-problème 2 : x >= ceil
      const p2: Problem = {
        sense: p.sense,
        c: [...p.c],
        cons: [
          ...node.problem.cons,
          { a: p.c.map((_, idx) => (idx === branchVarIdx ? 1 : 0)), op: ">=", b: ceilVal }
        ]
      };

      const node1: BBNode = {
        id: nodeIdCounter++,
        parentId: node.id,
        depth: node.depth + 1,
        condition: `${varName} ≤ ${floorVal}`,
        problem: p1,
        solution: null,
        status: "pending",
        z: 0,
        x: [],
        children: []
      };

      const node2: BBNode = {
        id: nodeIdCounter++,
        parentId: node.id,
        depth: node.depth + 1,
        condition: `${varName} ≥ ${ceilVal}`,
        problem: p2,
        solution: null,
        status: "pending",
        z: 0,
        x: [],
        children: []
      };

      nodes.push(node1, node2);
      node.children.push(node1.id, node2.id);
      
      // Ajout à la file (on explore d'abord la branche qui semble la plus prometteuse, ou simplement les deux)
      queue.push(node1.id, node2.id);
    }
  }

  // Marquer le meilleur nœud comme optimal
  if (bestNodeId !== null) {
    nodes[bestNodeId].status = "optimal";
    return { status: "optimal", nodes, bestNodeId, z: bestZ, x: bestX, iters };
  }

  return { status: "infeasible", nodes, bestNodeId: null, z: 0, x: [], iters };
}
