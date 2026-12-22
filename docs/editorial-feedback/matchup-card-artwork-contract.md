# Matchup card artwork: format is part of the release contract

Use the established split matchup card: a recognizable player from the left team, a recognizable player from the right team, and the correspondent in the small corner avatar. Keep the VS and existing labels. A correspondent still, logo-only card, stock photo or two portraits from the same team does not satisfy this, even when playback passes.

Before render/publish, bind the ordered left and right team IDs and one actual starter per side to the exact edition, pairing and week. Select the portrait using the verified player ID, not a team name search or last week's roster. New matchup batches should use `lib/matchup-thumbnail-contract.mjs` and the corresponding browser assertion. The format check runs at build time, and the hosted release check verifies two decoded, correctly bound half-card portraits and the small avatar on the card before testing playback. Don't silently substitute artwork when a portrait is unavailable: resolve it or surface the exception for explicit editorial approval.

The Week 15 stills were an emergency fallback, not design precedent. The approved video IDs, scripts and playback/archive checks are independent of artwork.
