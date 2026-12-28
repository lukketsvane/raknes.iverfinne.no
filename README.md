# raknes.iverfinne.no

slektstre med namneregister, forteljingar og kjelder.

## nettutgåva

[opne slektsarkivet](https://raknes.iverfinne.no) · [Palmar si slekt](https://raknes.iverfinne.no/#palmar) · [les kjeldene i lag](https://raknes.iverfinne.no/#palmar/brev) · [leit i anelista](https://raknes.iverfinne.no/#palmar/anar)

Frå Palmar kan du fylgje foreldra Per og Elen bakover. Vel eit ledd i slektsvegen for å lese det aktuelle avsnittet i kyrkjeboka, skiftet eller tingboka. Trykk på utsnittet for å sjå heile sida. Under «les kjeldene» finn du peikaren til arkivet og eventuelle avvik i namn eller årstal.

I [arvelista frå Høljenes i 1798](https://raknes.iverfinne.no/#palmar/holjenes) kan du velja namn i handskrifta. [Samanlikn Synneve og Søneve](https://raknes.iverfinne.no/#palmar/par/synneve) og sjå kva som framleis er uvisst [på vegen til Slettali](https://raknes.iverfinne.no/#palmar/skjerve/7092).

Kvar vurdering gjeld éin overgang mellom barn og forelder. Ei sikker opplysning om ein gard på 1500-talet stadfestar ikkje alle dei seinare ledda. Under «kor langt kjem me?» finn du lenkjer til dei ledda som førebels byggjer på fleire indisium, ei ætteliste eller ein open hypotese.

På sida [dei eldste kjeldene](https://raknes.iverfinne.no/#palmar/brev/1592) står dokumenta ved sida av lesinga. Vel eit årstal for å sjå brev, rekneskap og skifte. [Skiftet på Rand frå 1490](https://raknes.iverfinne.no/#palmar/brev/1490) er eit døme på eit eldre spor som me førebels må halde utanfor anetavla.

vercel publiserer automatisk på `raknes.iverfinne.no` når endringar blir sende til `main`.

nettutgåva ligg i `public/`. start lokalt frå rota av lageret.

```sh
cat bok/raknes-forteljingar-v4.pdf.1 bok/raknes-forteljingar-v4.pdf.2 > public/filer/raknes-forteljingar-v4.pdf
python3 -m http.server --directory public 8000
```

vercel set saman dei to delane av forteljingsboka ved bygging. bileta og dei andre filene i nettutgåva ligg direkte i `public/`.

til slutt deler `pakk.js` opp `public/index.html`, så ei side kan lesast før heile arkivet er henta. rediger berre `public/index.html`. stoggar skriptet, blir fila publisert som ho er. slik ser du den delte utgåva lokalt.

```sh
cp -r public ut
node pakk.js ut
python3 -m http.server --directory ut 8000
```

## den tidlegare utgåva for lokal bruk

`bygg.py` og `src/` er bevarte for bruk med den tidlegare innhaldspakka.

pakk ut den private innhaldspakka i rotmappa. du skal ha `privat/data.json`, `privat/innhald.js` og `privat/ressursar/` ved sida av `src/`. bruk berre ei pakke du stolar på. ho inneheld kode som køyrer i nettlesaren.

bygg med python 3.9 eller nyare.

```sh
python3 bygg.py
```

opne `dist/index.html` i nettlesaren. køyr byggjesteget på nytt etter endringar.

## personvern

både `privat/` og `dist/` inneheld personopplysningar. hald dei utanfor git og opne nettenester. den offentlege nettutgåva inneheld familiedata og bilete som er publiserte med godkjenning.
