# API overview

Open /docs for interactive FastAPI schemas. Use a private X-Session header of 64 random lowercase hex characters. All paths below are under /api and scoped to the guest. Resource identifiers are opaque.

|Method|Path|Purpose|
|---|---|---|
|GET|/documents|Course metadata and AI availability|
|POST|/demo?course=network|Open or create network, python, cloud or sql|
|POST|/documents|Multipart file or title and text. PDF up to 10 MiB, 200 pages, 500000 extracted characters|
|GET, DELETE|/documents/{id}|Read page text or delete course and linked records|
|POST|/documents/{id}/rename|JSON title up to 180 characters|
|POST|/documents/{id}/summary or /explain|Study sheet with cited points|
|POST|/documents/{id}/tutor|Question and recent history|
|POST|/documents/{id}/quiz|Question prompts and choices only|
|POST|/quiz/{id}/submit|answers array of zero-based indices. -1 counts as skipped. Returns result once|
|POST|/documents/{id}/cards or /manual|Generate a deck or save question, answer, topic and page|
|POST|/cards/{id}/update/content|Edit card and restart scheduling|
|POST|/cards/{id}/{rating}|Again, Hard, Good or Easy|
|DELETE|/cards/{id}|Remove a card|
|GET|/documents/{id}/adapt|Topic evidence and suggested difficulty|
|GET|/stats|Guest results, average and cards|

Study options include lang (EN, FR, AR), level, length, count (5, 10, 20), page (0 for all) and focus labels. Short prepared courses allow at most ten questions and a single demo page allows five. HTTP 404 also covers foreign records. 409 indicates duplicate content. 413 and 422 indicate size or input errors. AI failures return a sanitized detail message.

