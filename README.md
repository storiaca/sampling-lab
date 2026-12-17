# samping-lab

Izvlačenje strukturisanih podataka iz poruka vozača/brokera pomoću lokalnih Ollama modela.
Cilj: videti na sopstvenom kodu sampling, strukturisan output, halucinacije i test-time compute
(Chip Huyen, *AI Engineering*, poglavlje 2).

## Setup

```bash
ollama pull llama3.2:3b
ollama pull qwen2.5:7b
npm install
pip install pandas   # samo za analizu
```

Ollama mora da radi na `http://localhost:11434` (promena: `OLLAMA_URL=...`).

## Dataset

`data/messages.json` ima 8 primera. **Dopuni na 20**, bar 5 teških slučajeva
(nema broja loada, dva vremena, sleng, greške u kucanju). Format je isti:
`id`, `difficulty` (`easy` | `hard`), `message`, `expected`.

## Pokretanje

```bash
npm run typecheck
npm run exp:a      # temperatura x model x 5 ponavljanja
npm run exp:b      # constrained vs prompt-only
npm run exp:c      # self-consistency (N=5, T=0.7) vs single (T=0)
npm run analyze    # tabele iz results/*.jsonl
```

Podešavanje preko env promenljivih: `MODELS="llama3.2:3b,qwen2.5:7b"`, `REPEATS=5`, `SAMPLES=5`.
Za brz probni prolaz: `REPEATS=1 MODELS=llama3.2:3b npm run exp:a`.

## Metrike

- `valid_json` / `valid_schema`: da li je izlaz parsabilan / prolazi zod šemu
- `accuracy`: udeo polja koja tačno odgovaraju očekivanom
- `hallu_rate`: očekivano `null`, model vratio vrednost
- `distinct_outputs`: broj različitih izlaza za istu poruku kroz ponavljanja (1 = potpuno dosledan)
- `avg_ms`: prosečno vreme poziva (kod `majority` je to zbir svih N poziva)

## Struktura

```
src/schema.ts        zod šema + JSON schema za Ollamu
src/prompt.ts        system prompt
src/ollama.ts        HTTP klijent
src/extract.ts       poziv + parsiranje + validacija
src/score.ts         poređenje sa očekivanim, halucinacije
src/run.ts           zajednička petlja i format rezultata
src/experiments/     a, b, c
analysis/analyze.py  pandas tabele
NOTES.md             tvoji zaključci
```
