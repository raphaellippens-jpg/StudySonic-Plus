# StudySonic+ — full release archive

Upload every file in this ZIP directly to the root of the `StudySonic-Plus` repository.

## Access behaviour
- A user must sign in with a valid, active StudySonic account. Inactive or unauthorized accounts are rejected and returned to the login page.
- Every admitted account can open every release in this archive, from V0.1 through V1.9. There are no per-account version assignments and the public boundary does not restrict StudySonic+ access.
- V1.6, V1.7 and V1.8 are retained and remain reachable; their source pages carry bug warnings.
- Device registration and the existing device limit remain active.

## Version mapping
`v1.html`–`v9.html` = V0.1–V0.9; `v10.html` = V1; `v11.html`–`v19.html` = V1.1–V1.9.

## Backend requirement
The shared Supabase project must provide `get_public_boundary()` for the informational boundary label and the existing `register_device(...)` RPC. No SQL, Edge Function source, service-role key, or other backend source is included in this website ZIP.

The archive is frontend-only. ZIP structure and JavaScript syntax were checked; live Supabase authentication and GitHub Pages deployment were not tested.
