# Slug validation

Article slugs must match `^[a-z0-9-]+$`.

A request with an invalid slug MUST be rejected with HTTP **422** and a body of
`{"errors": {"slug": ["is invalid"]}}`.
