# Actor genre V2: method and limits

- All 1,865 collectible cards × 17 genres are materialized by immutable card ID. The original embedded DB is unchanged.
- Evidence: dated representative film, credited character, existing performance interpretation, same-year additional credited films from the catalogue and all-card-photos.json, 305-title editorial genre supplement, and dated editorial career milestones for selected actors.
- The existing database is a selection of film credits rather than a complete filmography for every person. Additional yearly credits are used only if a genre is corroborated by the catalogue or genre supplement. No unsupported genre is treated as proven; lower scores are transferable-skill estimates. 2026 entries remain provisional.
- Career grouping uses the stable identity in the card ID, not the translated display name; every contribution stops at the card release year (special cards use representative film year). Prior results and contracts are not rewritten.
- Genre specialization is separate from OVR and role stats, and ratings are fictional gameplay judgments, not external review scores.
- Shooting genre adjustment applies once per acting performance, bounded to -12/+8 before versatility mitigation; ticket-power adjustment is separate, bounded to 0.78–1.10. The generic genre chemistry achievement is still discoverable, but its redundant final art modifier is removed. Named chemistry is unchanged. Awards consume existing performance/film results rather than adding a new genre modifier.
- Player-entered custom genre ratings continue to override the generated catalogue scores.
- Selected dated milestone spot-checks: https://schwarzenegger.com/filmography ; https://en.wikipedia.org/wiki/Jim_Carrey_filmography
- Rebuild using python tools/build-actor-genre-v2.py; verify using node tools/verify-actor-genre-v2.cjs.


## Approved re-audit, 2026-12-31
1,865 cards, 31,705 ratings. 23,385 ratings have dated film or previously documented stage evidence pointers; 8,320 without an eligible evidence pointer retain the prior score. Evidence is not a claim of exhaustive individual verification. User approved skipping further non-film research and deploying the audit. Canonical source: tools/actor-genre-reaudit-07.json. The old builder is retained as fallback only; the canonical snapshot prevents overwriting approved ratings.
