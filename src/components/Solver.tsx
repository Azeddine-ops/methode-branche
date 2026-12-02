import { useState } from "react";
import type { BBSolution } from "../lib/branchAndBound";
import { solveBB } from "../lib/branchAndBound";
import type { Op, Problem, Sense } from "../lib/simplex";
import { PRESETS, fmt } from "../lib/simplex";
import Plot from "./Plot";
import TableauView from "./TableauView";

const SUB = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];
const sub = (i: number) => SUB[i] ?? String(i);
const num = (s: string) => {
  const v = parseFloat(s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(v) ? v : 0;
};

type CRow = { a: string[]; op: Op; b: string };

/* Exemple Branch & Bound du cours (1.4) */
const INITIAL: Problem = {
  sense: "max",
  c: [5, 4],
  cons: [
    { a: [1, 1], op: "<=", b: 5 },
    { a: [10, 6], op: "<=", b: 45 },
  ],
};

export default function Solver() {
  const [sense, setSense] = useState<Sense>(INITIAL.sense);
  const [cStr, setCStr] = useState<string[]>(INITIAL.c.map(String));
  const [rows, setRows] = useState<CRow[]>(
    INITIAL.cons.map((c) => ({ a: c.a.map(String), op: c.op, b: String(c.b) })),
  );
  const [res, setRes] = useState<BBSolution | null>(() => solveBB(INITIAL));
  const [problem, setProblem] = useState<Problem | null>(INITIAL);
  const [dirty, setDirty] = useState(false);
  const [presetId, setPresetId] = useState<string | null>("poly");
  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(null);

  const touch = () => {
    setDirty(true);
  };

  const build = (): Problem => ({
    sense,
    c: cStr.map(num),
    cons: rows.map((r) => ({ a: r.a.map(num), op: r.op, b: num(r.b) })),
  });

  const run = (p: Problem) => {
    setProblem(p);
    const result = solveBB(p);
    setRes(result);
    setSelectedNodeId(result.nodes.length > 0 ? 0 : null);
    setDirty(false);
  };

  const applyPreset = (pr: Problem) => {
    setSense(pr.sense);
    setCStr(pr.c.map(String));
    setRows(pr.cons.map((c) => ({ a: c.a.map(String), op: c.op, b: String(c.b) })));
    run({
      sense: pr.sense,
      c: [...pr.c],
      cons: pr.cons.map((c) => ({ a: [...c.a], op: c.op, b: c.b })),
    });
  };

  const setCoef = (i: number, v: string) => {
    setCStr((s) => s.map((x, k) => (k === i ? v : x)));
    touch();
  };
  const setCell = (ri: number, ci: number, v: string) => {
    setRows((rs) => rs.map((r, k) => (k === ri ? { ...r, a: r.a.map((x, j) => (j === ci ? v : x)) } : r)));
    touch();
  };
  const addVar = () => {
    if (cStr.length >= 5) return;
    setCStr((s) => [...s, "0"]);
    setRows((rs) => rs.map((r) => ({ ...r, a: [...r.a, "0"] })));
    touch();
  };
  const delVar = (i: number) => {
    if (cStr.length <= 2) return;
    setCStr((s) => s.filter((_, k) => k !== i));
    setRows((rs) => rs.map((r) => ({ ...r, a: r.a.filter((_, j) => j !== i) })));
    touch();
  };
  const addRow = () => {
    if (rows.length >= 6) return;
    setRows((rs) => [...rs, { a: cStr.map(() => "0"), op: "<=", b: "10" }]);
    touch();
  };
  const delRow = (i: number) => {
    if (rows.length <= 1) return;
    setRows((rs) => rs.filter((_, k) => k !== i));
    touch();
  };

  const selectedNode = res?.nodes.find((n) => n.id === selectedNodeId);
  const snap = selectedNode?.solution?.snaps[selectedNode.solution.snaps.length - 1];

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* ------------------------- FORMULAIRE ------------------------- */}
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-[76px] lg:max-h-[calc(100vh_-_100px)] lg:overflow-y-auto lg:pr-2">
          <div className="border border-ink/70 bg-card">
            <div className="flex items-center justify-between border-b border-ink/70 bg-paper2 px-4 py-2.5">
              <span className="eyebrow">Saisie du problème</span>
              <span className="eyebrow text-ink/45">PL · {cStr.length} inconnues</span>
            </div>

            <div className="space-y-5 p-4">
              {/* sens */}
              <div>
                <div className="eyebrow mb-2 text-ink/50">Sens de l'optimisation</div>
                <div className="flex">
                  {(["max", "min"] as Sense[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setSense(s);
                        touch();
                      }}
                      className="btn flex-1"
                      style={
                        sense === s
                          ? { background: "#16130f", color: "#f2ede3" }
                          : { background: "transparent", color: "#16130f" }
                      }
                    >
                      {s === "max" ? "Maximiser z" : "Minimiser z"}
                    </button>
                  ))}
                </div>
              </div>

              {/* fonction objectif */}
              <div>
                <div className="eyebrow mb-2 text-ink/50">Fonction objectif</div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
                  <span className="text-[15px] font-semibold">{sense === "max" ? "max z =" : "min z ="}</span>
                  {cStr.map((v, i) => (
                    <span key={i} className="flex items-center gap-1.5">
                      {i > 0 && <span className="text-ink/45">+</span>}
                      <input
                        className="field"
                        value={v}
                        inputMode="decimal"
                        aria-label={`coefficient de x${i + 1}`}
                        onChange={(e) => setCoef(i, e.target.value)}
                      />
                      <span className="text-[13px] text-ink/70">·x{sub(i + 1)}</span>
                      {cStr.length > 2 && (
                        <button
                          onClick={() => delVar(i)}
                          className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/5 text-[14px] text-ink/40 transition-all hover:bg-rouge hover:text-white"
                          title="Supprimer cette variable"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                  {cStr.length < 5 && (
                    <button onClick={addVar} className="btn btn-dashed">
                      + inconnue
                    </button>
                  )}
                </div>
              </div>

              {/* contraintes */}
              <div>
                <div className="eyebrow mb-1 text-ink/50">Contraintes · xⱼ ≥ 0</div>
                <div className="border-t border-ink/15">
                  {rows.map((r, i) => (
                    <div
                      key={i}
                      className="flex flex-wrap items-end gap-x-2 gap-y-2 border-b border-ink/15 py-2.5"
                    >
                      <span className="eyebrow mb-1 w-7 shrink-0 text-ink/45">C{sub(i + 1)}</span>
                      {r.a.map((v, j) => (
                        <span key={j} className="flex flex-col items-center">
                          <input
                            className="field"
                            value={v}
                            inputMode="decimal"
                            aria-label={`contrainte ${i + 1}, coefficient x${j + 1}`}
                            onChange={(e) => setCell(i, j, e.target.value)}
                          />
                          <span className="mt-0.5 text-[10px] text-ink/50">x{sub(j + 1)}</span>
                        </span>
                      ))}
                      <select
                        className="field-sel mb-[1px]"
                        value={r.op}
                        aria-label={`opérateur contrainte ${i + 1}`}
                        onChange={(e) => {
                          const op = e.target.value as Op;
                          setRows((rs) => rs.map((x, k) => (k === i ? { ...x, op } : x)));
                          touch();
                        }}
                      >
                        <option value="<=">{"≤"}</option>
                        <option value=">=">{"≥"}</option>
                        <option value="=">{"="}</option>
                      </select>
                      <input
                        className="field"
                        value={r.b}
                        inputMode="decimal"
                        aria-label={`second membre contrainte ${i + 1}`}
                        onChange={(e) => {
                          const b = e.target.value;
                          setRows((rs) => rs.map((x, k) => (k === i ? { ...x, b } : x)));
                          touch();
                        }}
                      />
                      {rows.length > 1 && (
                        <button
                          onClick={() => delRow(i)}
                          aria-label={`supprimer la contrainte ${i + 1}`}
                          className="mb-1 ml-auto text-[14px] text-ink/35 transition-colors hover:text-rouge"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <button onClick={addRow} className="btn btn-dashed" disabled={rows.length >= 6}>
                    + contrainte
                  </button>
                  <span className="eyebrow text-ink/35">{rows.length}/6</span>
                </div>
              </div>

              {/* résolution */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  className="btn btn-red flex-1"
                  onClick={() => {
                    run(build());
                  }}
                >
                  Résoudre avec Branch & Bound
                </button>
              </div>
              {dirty && (
                <p className="rise text-[12px] text-rouge">
                  ▲ Formule modifiée — relancez la résolution pour actualiser les tableaux.
                </p>
              )}
            </div>
          </div>

          {/* exemples */}
          <div className="mt-5">
            <div className="eyebrow mb-2 text-ink/50">Exemples du chapitre</div>
            <ul className="border-t border-ink/15">
              {PRESETS.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => {
                      setPresetId(p.id);
                      applyPreset(p.p);
                    }}
                    className={`group flex w-full items-baseline gap-3 border-b border-ink/15 py-2.5 text-left transition-colors hover:bg-paper2 ${
                      presetId === p.id ? "bg-paper2" : ""
                    }`}
                  >
                    <span className="text-[14px] font-semibold underline decoration-rouge decoration-2 underline-offset-4 group-hover:text-rouge">
                      {p.label}
                    </span>
                    <span className="ml-auto shrink-0 text-[11px] text-ink/40 transition-colors group-hover:text-rouge">
                      charger →
                    </span>
                    <span className="sr-only">{p.blurb}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[12px] leading-relaxed text-ink/55">
              {PRESETS.find((p) => p.id === presetId)?.blurb ?? "Cinq problèmes types pour tester l'algorithme."}
            </p>
          </div>
        </div>
      </div>

      {/* ------------------------- RÉSULTATS ------------------------- */}
      <div className="lg:col-span-7">
        {!res && (
          <div className="flex min-h-[340px] flex-col items-center justify-center border border-dashed border-ink/40 bg-card/60 px-6 py-14 text-center">
            <span className="display text-[44px] text-ink/30">Aucun tableau</span>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-ink/55">
              Saisissez une fonction objectif et des contraintes, puis lancez la résolution.
              Chaque pivotement sera donné sous forme de tableau annoté.
            </p>
          </div>
        )}

        {res && problem && (
          <div className="space-y-6">
            {/* statut + solution */}
            <StatusCard res={res} />

            {/* figure */}
            {/* Plot expects a 'Solution' (not BBSolution) but just needs status & snaps/xs for drawing.
                We can adapt Plot or pass null for now. Let's adapt it properly. */}
            <Plot problem={problem} bbRes={res} />

            {/* Arbre B&B */}
            <div>
              <div className="mb-3 flex items-baseline gap-3">
                <h3 className="display text-[30px]">Arbre d'exploration</h3>
                <span className="eyebrow text-ink/45">{res.nodes.length} nœuds évalués</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {res.nodes.map((node) => {
                  const isBest = node.id === res.bestNodeId;
                  const isSelected = node.id === selectedNodeId;
                  
                  let tone = "border-ink/20 hover:border-ink/50";
                  if (node.status === "infeasible" || node.status === "pruned_bound") tone = "border-ink/10 opacity-60";
                  if (node.status === "fractional") tone = "border-bleu/40 bg-bleu/5";
                  if (node.status === "integer") tone = "border-olive/40 bg-olive/5";
                  if (node.status === "optimal" || isBest) tone = "border-rouge bg-rouge/5";

                  if (isSelected) tone += " ring-2 ring-rouge ring-offset-2 ring-offset-paper";

                  return (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`text-left flex flex-col gap-1.5 border bg-card p-3 transition-all ${tone}`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="eyebrow font-bold text-ink">Nœud {node.id}</span>
                        <span className="text-[10px] text-ink/50">Prof. {node.depth}</span>
                      </div>
                      
                      <div className="text-[12.5px] font-semibold text-ink/80 border-b border-ink/10 pb-1.5">
                        {node.condition}
                      </div>

                      <div className="text-[12px] leading-relaxed text-ink/70">
                        {node.status === "infeasible" ? (
                          <span className="text-ink/50 italic">Irréalisable</span>
                        ) : (
                          <>
                            {node.x.map((v, i) => `x${i + 1}=${fmt(v)}`).join(", ")}<br />
                            <span className="font-semibold text-ink">Z = {fmt(node.z)}</span>
                          </>
                        )}
                      </div>

                      <div className="mt-auto pt-1.5">
                        {node.status === "fractional" && <span className="eyebrow text-bleu">Branch sur {node.branchedOn}</span>}
                        {node.status === "integer" && !isBest && <span className="eyebrow text-olive">Solution entière (BI)</span>}
                        {node.status === "pruned_bound" && <span className="eyebrow text-ink/40">Élagué (Borne)</span>}
                        {(node.status === "optimal" || isBest) && <span className="eyebrow text-rouge">Optimum global</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedNode && snap && (
                <div className="mt-8 space-y-3 rise">
                  <div className="flex items-baseline gap-3">
                    <h4 className="display text-[24px]">Détail du Nœud {selectedNode.id}</h4>
                    <span className="eyebrow text-ink/50">Tableau final de la relaxation continue</span>
                  </div>
                  <TableauView snap={snap} />
                  <div className="border-l-2 border-rouge bg-card px-4 py-3">
                    <div className="eyebrow mb-1.5 text-rouge">Conclusion du nœud</div>
                    <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-ink/85">
                      {selectedNode.status === "fractional" ? `Solution fractionnaire. On sépare le problème en deux branches sur la variable ${selectedNode.branchedOn}.` :
                       selectedNode.status === "pruned_bound" ? "Élagage par borne : la valeur relaxée (Z) est moins bonne ou égale à la meilleure solution entière connue (BI)." :
                       selectedNode.status === "infeasible" ? "Élagage : Ce sous-problème ne possède aucune solution réalisable." :
                       "Solution entièrement entière ! Elle met à jour la borne inférieure (BI)."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusCard({ res }: { res: BBSolution }) {
  const ok = res.status === "optimal";
  const tone =
    res.status === "optimal"
      ? { border: "border-olive", bg: "bg-olive", text: "text-olive" }
      : { border: "border-rouge", bg: "bg-rouge", text: "text-rouge" };

  return (
    <div className="border border-ink/70 bg-card">
      <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 ${tone.bg}`}>
        <span className="eyebrow text-card">
          {ok ? "Solution entière optimale" : res.status === "unbounded" ? "Problème non borné" : "Aucune solution entière"}
        </span>
        <span className="eyebrow text-card/80">
          {ok ? `${res.nodes.length} nœuds explorés` : "arrêt de l'algorithme"}
        </span>
      </div>

      <div className="grid gap-0 sm:grid-cols-[1.1fr_1fr]">
        <div className="border-b border-ink/15 p-5 sm:border-b-0 sm:border-r">
          <div className="eyebrow mb-2 text-ink/50">Valeur optimale</div>
          {ok ? (
            <div className="display text-[clamp(44px,7vw,68px)]">
              Z<span className="align-super text-[0.42em]">*</span> = {fmt(res.z)}
            </div>
          ) : (
            <div className={`display text-[clamp(34px,5.4vw,52px)] ${tone.text}`}>
              {res.status === "unbounded" ? "Z* = +∞" : "Z* : ∅"}
            </div>
          )}
          <p className="mt-3 text-[13px] leading-relaxed text-ink/70">
            {ok ? "L'algorithme a prouvé l'optimalité de cette solution entière par Branch & Bound." : "L'arbre a été entièrement élagué sans trouver de solution admissible."}
          </p>
        </div>

        <div className="p-5">
          <div className="eyebrow mb-2 text-ink/50">Variables de décision</div>
          {ok ? (
            <ul className="space-y-1.5">
              {res.x.map((v, i) => (
                <li key={i} className="flex items-baseline justify-between gap-3 border-b border-ink/12 pb-1.5">
                  <span className="text-[14px] text-ink/75">x{sub(i + 1)}</span>
                  <span className="num text-[19px] font-semibold">{fmt(v)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] leading-relaxed text-ink/65">—</p>
          )}
        </div>
      </div>
    </div>
  );
}
