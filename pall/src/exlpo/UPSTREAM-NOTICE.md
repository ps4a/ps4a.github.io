# PS4 14.05 source notice

The 14.05 exploit chain and its font asset in this directory are based on the 14.05 host implementation from [X-F1REBALL-X/ps4-jb](https://github.com/x-f1reball-x/ps4-jb), specifically `host/1405/` at upstream commit `e915ba6` (2026-12-25). The worker implementation is unchanged from that source; the main script only adjusts asset URLs for the `/pall` location, keeps this host's selected payload path, and includes the upstream race-array bounds check.

Upstream project license: **GNU AGPL-3.0**. The top-level `pall/LICENSE` applies to this derivative as well. Upstream credits include Mansour (`mansoor0x`) for the 14.05 exploit and THE GAMING MASTER (`gm13j`) for the host files; GoldHEN is by SiSTR0 and its contributors.