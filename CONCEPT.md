# Jingle and the connected lands

A 3D train game for a curious, computer-fluent child of 4–6. No losing, no timers, no reading needed.

## Now: the Christmas land
Drive Jingle, choose tracks, collect five animal friends who each add an instrument to "Jingle Bells", then light the village tree.

## Later: one connected railway
- Every train lives in its own land: Christmas snow, the blue helper train's green hills, the night land, the ocean land, and one she helps invent.
- The lands are joined at junction stations. Local trains stay in their own land, so to travel on she gets off at a junction station and boards the next land's local train.
- Open question: do her animal friends change trains with her?

## What this means for the code
- `src/track.js`: a land is a set of named segments and switches. A junction station is a platform on a segment, so a land can gain one without changing the driving code.
- `src/world.js`, `src/train.js`: scenery and train belong to a land. Split them per land when the second one is built, not before.
- Progress is saved per land. Things about her (name, voices, head control) are shared by all lands.
