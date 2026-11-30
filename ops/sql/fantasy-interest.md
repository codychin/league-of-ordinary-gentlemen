# Fantasy early access: deployment boundary

The staging page is an end-to-end demo. It accepts only synthetic `@example.com` addresses and writes nowhere, even if production credentials are inadvertently available. There is no automated mail.

For deployment after explicit approval:

1. Review the email purpose statement and assign an owner for responding to privacy/deletion requests, retaining only addresses needed for the pilot. Apply `fantasy-interest.sql` to the authorized Brief database using the migration role. Verify anon/authenticated cannot select either table or execute the RPC and that the private service RPC accepts one synthetic request, deduplicates it, saves the optional answer, and rate-limits.
2. Review the server-only database credentials and set `BRIEF_FANTASY_INTEREST_ENABLED=1` on production only. The API refuses production writes without that flag, the private RPC, and the trusted ingress IP header. The flag is the immediate rollback; the retained list does not need to be dropped. Reconcile any synthetic test row as part of launch QA. No newsletter enrollment or email vendor integration is included.
3. Verify live submission, optional answer and duplicate behavior; no raw email or answer in page analytics, URLs or application error output. Read interest and commissioner counts via protected aggregate queries, not a public endpoint. Invalidate any tested signup before sharing the product publicly.
4. Revisit `/fantasy` sitemap and index eligibility for the genuine launch. This staging implementation keeps the coming-soon page outside the editorial sitemap and does not change article canonicals or the homepage.
