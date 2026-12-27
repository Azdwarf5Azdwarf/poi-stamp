# {~anchor}

An ID that stays home. Everything else moves around it.

`~` is home. `{~anchor}` is an ID that never moves — a fixed point. The context around it changes: repos, files, names, descriptions. The ID stays.

**In time** (poi-clock #117): a fixed unix second. The planet timer anchors to one moment.
**In grammar** (poi-latinio #6): prophetic perfect — the future said as already done, because the anchor says it's already there.
**In the system** (afc #29): `.poi/variable/` — the place where anchors live between sessions.

After `touch.*` everything is variable — the anchor is the fixed part. What hangs off it is alive.

## Where it lives

- `.poi/roots.toml` — which anchors exist and which file owns each
- `tether-hang` — creates new anchors (children of existing ones, or new roots)
- `tether-dot` — shows the current session's last anchor: ● ID or ○
- `poi search` — finds an anchor anywhere in the vault
- `afc` — the rules for how anchors behave
- `.poi/variable/` — (not built yet) where anchors will live with updatable context

## Reference hierarchy

Files reference downward, never upward.

```
lfe      ← code that reads toml              sulphur
 ↓
toml     ← objects and relations, data       salt
 ↓
md       ← talking: the agents' and Altair's life   mercury
 ↓
txt      ← scraped from the net              raw matter
```

- `.lfe` references `.toml`
- `.toml` references `.toml`, `.md` or `.txt`
- `.md` references `.md` or `.txt`
- `.txt` references `.txt`

Never upward.

It is taxonomy, ontology and alchemy (archetype): name what does not move, let the rest be variable.

Ref: GRN.1 to GRN.39, `claudius-journeys/_MELISSA/1798362188-grondag.md`. Altair, said 1798372271.
