# Hero interni: ricostruzione dei margini

Le 36 sorgenti coprono gli 80 percorsi interni in italiano e inglese.
Ogni WebP di questa cartella contiene una sola scena panoramica continua.
Le strisce copiate dai pixel marginali nelle precedenti esportazioni v2
sono state ricostruite con lo strumento integrato `image_gen`.

`fonti.json` registra riferimento, prompt completo e ritaglio del workspace
per ciascun master. `fonti-tablet.json` registra le 10 composizioni aggiuntive
per tablet e desktop piccoli (fino a 1279px), con più respiro attorno ai soggetti.
I PNG originali dello strumento sono conservati nella
cartella locale `.codex/generated_images`; questi WebP sono le copie di
progetto. Il bianco del workspace di generazione è escluso dai master.

`profili.json` conserva le dimensioni già misurate dei banner per pagina e
intervallo responsive. `fuochi.json` posiziona il soggetto rispetto al
contenitore centrale; `inquadrature.json` registra le esportazioni effettive.

Rigenerazione ripetibile: `node scripts/esporta-banner.mjs`.
L'esportatore usa soltanto una scala uniforme e ritagli dentro la fotografia:
non estende bordi, non duplica fondali e non deforma separatamente gli assi.
I vecchi file rimangono in `assets/banner-v2` e `public/media/banner-v2`
come backup. Home e la grafica SVG mobile interna restano nelle versioni
approvate; il comando interviene soltanto sugli hero interni da 768px.

Gli screenshot prima/dopo e i risultati delle verifiche nel browser sono
conservati localmente in `migrazione/banner-v2/prima-v3` e
`migrazione/banner-v3/`. I controlli automatici verificano caricamento,
titoli e overflow: la qualità dei riempimenti e dei ritagli richiede anche
il controllo visivo degli screenshot.
