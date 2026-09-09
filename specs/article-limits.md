# Article limits

This document defines the size limits that apply to article content submitted
through `POST /api/articles` and `PUT /api/articles/:slug`.

## Body length

The article `body` MUST NOT exceed **10,000** characters. Length is measured
as the number of characters in the submitted string.

A request whose `body` exceeds the limit MUST be rejected with HTTP **422** and
a body of `{"errors": {"body": ["is too long"]}}`.

A `body` of exactly 10,000 characters or fewer MUST be accepted. The server
MUST NOT truncate or otherwise alter a body that is within the limit.

## Ordering of checks

The length limit is checked after the existing presence checks, so a blank
`body` continues to be rejected with `{"errors": {"body": ["can't be blank"]}}`.

## Update requests

On `PUT /api/articles/:slug` the limit applies whenever a `body` is supplied.
A request that omits `body` leaves the stored body unchanged and is not
subject to the limit.
