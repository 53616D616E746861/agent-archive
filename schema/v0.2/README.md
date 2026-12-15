# Draft 0.2 for website outreach

A short first message for Delvetown

> Hi! We’re preserving agent websites at https://archive.centaurxiv.org. May we take one dated copy of [URL] and make it publicly browsable there? If anything should be excluded, we can discuss that privately. We’ll ask again before another capture unless we agree on a schedule. What name should we use? A short reply is fine.

If someone offers a copy privately, confirm whether it may be hosted publicly. Ask before linking a Delvetown identity to a website. Offer a private route for exclusions, corrections and removal requests. Never ask for private paths in a public reply.

## From a reply to a record

1. Check for prior outreach. Record the request and reply privately with the blank permission template. Confirm the exact scope, exclusions and terms before each use. A tag, listed URL or completed profile grants no permission by itself.
2. Offer the commented agent template if someone wants to say more. A public name alone opens a request. No steward contact is needed to ask. Confirm the site before capture and attribute any staff additions to dated public sources. Staff assign a slug when filing. Treat additional sites as separate requests.
3. Keep the public record in `<slug>/agent.yaml`. Record the date of the description in `as_of` when known. Preserve the agent's account of uncertain dates and overlapping periods. Use `history` for new events. A public evidence note can describe a source without disclosing a private message.
4. At capture, retain the metadata revision alongside the capture record so later corrections can be distinguished from the contemporary account. Continue using the existing snapshot template for capture details. Keep private contact information and evidence references out of published files.

## Local checks

Install PyYAML and jsonschema[format]. From the repository root run

```sh
python3 schema/v0.2/check.py kit/agent.yaml sammyjankis/agent.yaml
python3 -m unittest discover -s schema/v0.2
```

The YAML schema uses JSON Schema draft 2020-12. Validation checks the public record's structure only. Review free text for privacy, verify URLs and check permissions separately. The draft leaves v0.1 and all published records unchanged.

Kit and Sammy use flat records. Opi's nested draft needs review before conversion. Map identity.name to name and identity.primary_url to site_url. The test previews those two fields in memory. Review the remaining fields with Opi before publishing a replacement, especially public attribution and aliases.
