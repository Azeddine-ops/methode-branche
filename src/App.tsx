import cover from "./assets/tree.jpg";
import history from "./assets/grid.jpg";
import paper from "./assets/paper.jpg";
import Solver from "./components/Solver";

const NOTES: { n: string; t: string; d: string }[] = [
  {
    n: "1.1",
    t: "Optimisation en nombres entiers (OLNE)",
    d: "Branche de l'optimisation où les variables de décision doivent prendre des valeurs entières. Modèle plus réaliste (on ne fabrique pas 1.5 voiture) mais plus complexe. L'ensemble des solutions admissibles devient discret.",
  },
  {
    n: "1.2",
    t: "Relaxation linéaire",
    d: "Consiste à supprimer la contrainte d'intégrité (x ∈ Zⁿ remplacé par x ∈ Rⁿ). On obtient un problème continu résoluble par le Simplexe. Sa solution fournit une borne idéale (BS pour maximiser), mais souvent non réalisable.",
  },
  {
    n: "1.3",
    t: "Le Branching (Séparation)",
    d: "Si la relaxation donne une valeur fractionnaire (ex: x₁ = 1.6), on divise le problème en deux sous-problèmes en fixant des bornes entières : x₁ ≤ 1 et x₁ ≥ 2. Cela crée un arbre de recherche.",
  },
  {
    n: "1.4",
    t: "Le Bounding (Évaluation)",
    d: "À chaque nœud de l'arbre, on calcule la relaxation continue. Cela donne une borne. On maintient aussi une Borne Inférieure (BI) qui est la valeur de la meilleure solution entièrement entière trouvée jusque-là.",
  },
  {
    n: "1.5",
    t: "L'Élagage (Pruning)",
    d: "On arrête d'explorer une branche (on élague) si : le sous-problème est irréalisable, la solution est entière (mise à jour de BI), ou si la borne du nœud est pire que la meilleure solution entière déjà connue (Z ≤ BI).",
  },
  {
    n: "1.6",
    t: "Autres méthodes : Coupes (Cutting Planes)",
    d: "Au lieu de séparer en arbre, on ajoute des contraintes (coupes de Gomory) qui éliminent la solution fractionnaire sans exclure les solutions entières. Souvent combiné avec Branch & Bound (Branch & Cut).",
  },
];

const TIMELINE: { y: string; t: string }[] = [
  { y: "1954", t: "Dantzig, Fulkerson et Johnson résolvent le premier problème du Voyageur de Commerce (TSP) de 49 villes en introduisant des méthodes de plans sécants (coupes)." },
  { y: "1958", t: "Ralph Gomory introduit l'algorithme des plans sécants (Cutting Planes), une méthode systématique pour résoudre l'optimisation en nombres entiers." },
  { y: "1960", t: "A.H. Land et A.G. Doig publient l'algorithme de séparation et évaluation (Branch and Bound), devenant la méthode standard des solveurs exacts modernes." },
  { y: "1965", t: "Edmonds introduit l'algorithme de couplage, prouvant que certains problèmes entiers ont une structure polynomialement résoluble." },
  { y: "1971", t: "Le théorème de Cook (et Karp) montre que de nombreux problèmes d'optimisation discrète sont NP-difficiles, limitant l'efficacité théorique des méthodes exactes." },
  { y: "Auj.", t: "Les solveurs modernes (CPLEX, Gurobi) utilisent le Branch & Cut, combinant la puissance de l'arbre de Land-Doig avec les coupes de Gomory." },
];

export default function App() {
  return (
    <div className="relative min-h-screen">
      {/* texture papier */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.55] mix-blend-multiply"
        style={{ backgroundImage: `url(${paper})`, backgroundSize: "cover", backgroundPosition: "center" }}
      />

      {/* dos de couverture */}
      <div className="pointer-events-none fixed left-0 top-0 z-50 hidden h-full w-10 items-center justify-center border-r border-ink/25 bg-paper2 xl:flex">
        <span
          className="eyebrow whitespace-nowrap text-ink/60"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          Projet 2 — Optimisation en nombres entiers · Recherche opérationnelle
        </span>
      </div>

      <div className="relative z-10 xl:pl-10">
        {/* ------------------------------- EN-TÊTE ------------------------------- */}
        <header className="sticky top-0 z-40 border-b border-ink/25 bg-paper/92 backdrop-blur-[2px]">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3">
            <span className="eyebrow text-ink/70">R.O. · Projet 2</span>
            <nav className="hidden gap-7 md:flex">
              {[
                ["#rappels", "01 · Rappels"],
                ["#solveur", "02 · Arbre de résolution"],
                ["#reperes", "03 · Repères"],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="eyebrow text-ink/55 transition-colors hover:text-rouge"
                >
                  {label}
                </a>
              ))}
            </nav>
            <span className="eyebrow text-rouge">Binôme</span>
          </div>
        </header>

        {/* -------------------------------- COUVERTURE --------------------------- */}
        <section className="border-b border-ink/25">
          <div className="mx-auto grid max-w-[1440px] lg:grid-cols-12">
            <div className="px-5 py-12 lg:col-span-7 lg:py-20 lg:pr-16">
              <div className="eyebrow text-rouge">Recherche opérationnelle · Chapitre 1 · Année 2025 — 2026</div>

              <h1 className="display mt-7 text-[clamp(58px,10vw,120px)] leading-[0.9]">
                Branch <em className="italic">&amp;</em>
                <br />
                Bound
              </h1>

              <div className="mt-7 flex max-w-2xl items-start gap-4 border-l-2 border-rouge pl-4">
                <p className="text-[15px] leading-relaxed text-ink/80">
                  Un programme d'optimisation linéaire en nombres entiers qui saisit un problème et affiche <strong className="font-semibold">l'arbre de séparation et d'évaluation complet</strong>.
                  Il explore l'ensemble des nœuds, calcule la relaxation via le Simplexe, effectue le branching sur les variables fractionnaires, et applique l'élagage pour trouver l'optimum entier.
                </p>
              </div>

              <div className="mt-11 grid max-w-xl gap-5 border-t border-ink/25 pt-6 sm:grid-cols-2">
                <label className="block">
                  <span className="eyebrow text-ink/50">Binôme — membre 01</span>
                  <div className="mt-1.5 w-full border-b border-dashed border-ink/45 bg-transparent pb-1.5 text-[15px]">
                    Amara Azeddine
                  </div>
                </label>
                <label className="block">
                  <span className="eyebrow text-ink/50">Binôme — membre 02</span>
                  <div className="mt-1.5 w-full border-b border-dashed border-ink/45 bg-transparent pb-1.5 text-[15px]">
                    Tamazirt Walid
                  </div>
                </label>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a href="#solveur" className="btn btn-red">
                  Ouvrir le solveur
                </a>
                <a href="#rappels" className="btn">
                  Rappels du chapitre
                </a>
              </div>
            </div>

            <div className="relative min-h-[300px] overflow-hidden border-t border-ink/25 lg:col-span-5 lg:min-h-0 lg:border-l lg:border-t-0">
              <img
                src={cover}
                alt="Bureau de recherche opérationnelle : crayon rouge, règle à calcul et tableaux vierges"
                className="absolute inset-0 h-full w-full object-cover"
                style={{ filter: "grayscale(0.3) sepia(0.28) contrast(1.06) brightness(1.02)" }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(242,237,227,0.55) 0%, rgba(242,237,227,0.05) 45%, rgba(22,19,15,0.35) 100%)",
                }}
              />
              <div className="stamp absolute bottom-6 left-6 border-[3px] border-rouge px-4 py-2 text-rouge">
                <div className="eyebrow leading-tight">Projet n° 2</div>
                <div className="text-[11px] leading-tight opacity-80">branch and bound</div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------ BANDE CRITÈRE -------------------------- */}
        <section className="border-b border-ink/25 bg-paper2/70">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-10 md:flex-row md:items-center md:justify-between">
            <div className="display text-[clamp(40px,6vw,72px)]">
              BI ≤ Z<sub className="text-[0.5em]">opt</sub> ≤ BS
            </div>
            <p className="max-w-md text-[13.5px] leading-relaxed text-ink/70 md:text-right">
              <span className="eyebrow block text-rouge">Encadrement de l'optimum</span>
              <span className="mt-2 block">
                La relaxation continue donne une borne idéale (BS), tandis que les solutions entières trouvées fournissent une borne inférieure (BI). L'algorithme réduit cet écart jusqu'à prouver l'optimalité.
              </span>
            </p>
          </div>
        </section>

        {/* -------------------------------- 01 RAPPELS --------------------------- */}
        <section id="rappels" className="mx-auto max-w-[1440px] scroll-mt-16 px-5 py-16">
          <Head
            num="01"
            title="Rappels du chapitre"
            sub="Les huit points à maîtriser avant de saisir la moindre contrainte."
          />
          <div className="mt-10 grid gap-x-14 gap-y-9 md:grid-cols-2">
            {NOTES.map((it) => (
              <article key={it.n} className="grid grid-cols-[auto_1fr] gap-4 border-t border-ink/25 pt-4">
                <span className="display text-[26px] leading-none text-rouge">{it.n}</span>
                <div>
                  <h3 className="text-[15px] font-semibold tracking-tight">{it.t}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink/75">{it.d}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Principes de l'élagage */}
          <div className="mt-14 border-t-2 border-ink pt-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="eyebrow text-rouge">
                Les 3 conditions d'élagage (Pruning) dans l'arbre
              </span>
              <span className="eyebrow text-ink/45">gérées automatiquement par l'algorithme</span>
            </div>
            <ul className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-3">
              {[
                ["1. Sous-problème irréalisable", "La branche est sans issue, on s'arrête."],
                ["2. Solution entière trouvée", "On met à jour la borne (BI) si elle est meilleure. Fin de branche."],
                ["3. Élagage par borne (Z ≤ BI)", "La relaxation donne un Z pire que la meilleure solution entière connue. Inutile de continuer."],
              ].map(([t, e]) => (
                <li key={t} className="border-t border-ink/25 pt-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-rouge">✓</span>
                    <span className="text-[14.5px] font-semibold">{t}</span>
                  </div>
                  <p className="mt-1.5 pl-5 text-[12.5px] leading-relaxed text-ink/60">{e}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* -------------------------------- 02 SOLVEUR --------------------------- */}
        <section id="solveur" className="border-t border-ink/25 bg-paper2/45">
          <div className="mx-auto max-w-[1440px] scroll-mt-16 px-5 py-16">
            <Head
              num="02"
              title="Génération de l'Arbre"
              sub="Saisissez z et les contraintes : l'algorithme génère l'arbre B&B, résout la relaxation continue par le Simplexe pour chaque nœud, et trouve la solution entière."
            />
            <div className="mt-11">
              <Solver />
            </div>
          </div>
        </section>

        {/* ------------------------------- 03 REPÈRES ---------------------------- */}
        <section id="reperes" className="relative scroll-mt-16 overflow-hidden border-t border-ink/25 bg-ink text-paper">
          <img
            src={history}
            alt="Salle de calcul des années 1950 : trieur à cartes perforées"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
            style={{ filter: "grayscale(0.5) sepia(0.4) contrast(1.1)" }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgba(22,19,15,0.86) 0%, rgba(22,19,15,0.72) 100%)" }}
          />
          <div className="relative mx-auto max-w-[1440px] px-5 py-16">
            <div className="flex flex-col gap-4 border-t-2 border-paper/80 pt-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-start gap-5">
                <span className="display text-[clamp(40px,6vw,72px)] leading-none text-rouge">03</span>
                <h2 className="display text-[clamp(34px,5vw,58px)]">Repères historiques</h2>
              </div>
              <p className="max-w-sm text-[13px] leading-relaxed text-paper/70 sm:text-right">
                D'un problème d'affectation de l'Armée de l'air à l'outil de calcul le plus utilisé de
                l'industrie.
              </p>
            </div>

            <ol className="mt-11 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {TIMELINE.map((t) => (
                <li key={t.y} className="border-t border-paper/30 pt-4">
                  <div className="display text-[44px] leading-none text-paper">{t.y}</div>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-paper/75">{t.t}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* --------------------------------- PIED -------------------------------- */}
        <footer className="border-t-2 border-rouge">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-10 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="eyebrow text-rouge">Projet 2 · Optimisation Nombres Entiers</div>
              <div className="display mt-2 text-[34px]">Branch and Bound</div>
              <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-ink/60">
                Recherche opérationnelle — implémentation de l'algorithme de séparation et évaluation, basé sur un moteur Simplexe sous-jacent.
              </p>
            </div>
            <div className="text-[12.5px] text-ink/60 md:text-right">
              <div className="eyebrow text-ink/45">Binôme</div>
              <div className="mt-1.5">Amara Azeddine</div>
              <div>Tamazirt Walid</div>
            </div>
          </div>

          <div className="mt-8 border-t border-ink/20 pt-6">
            <div className="eyebrow text-ink/45">Références du chapitre</div>
            <div className="mt-3 grid gap-x-10 gap-y-2 text-[12.5px] leading-relaxed text-ink/65 md:grid-cols-2">
              <p>
                [1] A.H. Land et A.G. Doig, « An automatic method of solving discrete programming problems », Econometrica, 1960 — publication originale de l'algorithme Branch and Bound.
              </p>
              <p>
                [2] R.E. Gomory, « Outline of an algorithm for integer solutions to linear programs », Bulletin of the American Mathematical Society, 1958.
              </p>
              <p>
                Cours de référence : Leslous UMMTO M1 ISI,{" "}
                <em className="font-display italic">Chapitre 1 : Optimisation en nombres entiers</em>. Notions de séparation, évaluation et élagage.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Head({ num, title, sub }: { num: string; title: string; sub: string }) {
  return (
    <div className="flex flex-col gap-4 border-t-2 border-ink pt-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-5">
        <span className="display text-[clamp(40px,6vw,72px)] leading-none text-rouge">{num}</span>
        <h2 className="display text-[clamp(34px,5vw,58px)]">{title}</h2>
      </div>
      <p className="max-w-sm text-[13px] leading-relaxed text-ink/60 sm:text-right">{sub}</p>
    </div>
  );
}
