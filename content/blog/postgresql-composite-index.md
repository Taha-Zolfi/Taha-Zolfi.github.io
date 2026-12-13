---
title: "PostgreSQL composite indexes: which column goes first?"
slug: "postgresql-composite-index"
category: "Databases"
description: "Build a reproducible order queue, compare composite and partial PostgreSQL indexes, and read EXPLAIN ANALYZE for sorting and buffer activity."
excerpt: "The kitchen needs the latest 20 queued orders for one shop. How many rows does the database have to examine before it can stop?"
cover: "index"
alt: "A selected row illuminated between stacked glass database layers"
tags: ["PostgreSQL","SQL","EXPLAIN"]
date: "2026-12-13T22:26:00Z"
featured: false
faq: [{"q":"Can I drop an existing single-column index?","a":"First check other queries, uniqueness constraints and usage statistics. A composite index may serve only some of the original access patterns."}]
---

A kitchen display has room for twenty tickets. `LIMIT 20` tells PostgreSQL how many rows to return. The access path determines how many rows it must consider to find them.

## Build a reproducible queue

Run this in a test session. The temporary table disappears at disconnect. The distribution is deliberately simple so the plans are easy to compare.

~~~sql
CREATE TEMP TABLE tickets AS
SELECT n AS id,
       n % 20 AS shop_id,
       CASE WHEN n % 7 = 0 THEN 'queued'
            ELSE 'done' END AS status,
       timestamp '2026-01-01' + n * interval '1 second' AS created_at
FROM generate_series(1, 200000) AS g(n);

ANALYZE tickets;
~~~

Twenty stores share the table. Every seventh ticket is queued. Timestamps here are a second apart. Real orders can tie, so include an ID tie-breaker.

## Save the baseline plan

~~~sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at
FROM tickets
WHERE shop_id = 3 AND status = 'queued'
ORDER BY created_at DESC, id DESC
LIMIT 20;
~~~

Start with the scan. Look for `Rows Removed by Filter` and note any Sort method. A top-N sort can keep a small working set while still examining every candidate.

Temporary table buffers appear under `local`. Regular tables usually report `shared`. A read may still hit the operating system cache, so avoid equating every read with physical disk access.

## Match the keys to the query

~~~sql
CREATE INDEX tickets_shop_status_time
ON tickets (shop_id, status, created_at DESC, id DESC);

ANALYZE tickets;
~~~

Run the same EXPLAIN again. The first two equality conditions narrow the index to one shop and status. Within that range the remaining keys match the requested order. If the planner takes that path it can stop at twenty without a separate sort.

Reversing the two equality keys can work for this exact query. The difference matters when a second report filters only by shop. A leading shop key can narrow that search, but the intervening status key still groups the results before time. Test that report separately.

## Consider the smaller queue

In a fresh test session repeat the setup and try a partial index instead.

~~~sql
CREATE INDEX tickets_queue_only
ON tickets (shop_id, created_at DESC, id DESC)
WHERE status = 'queued';
~~~

Only queued rows occupy this index. The planner must prove the query implies its predicate. If the application parameterizes status, check the generic prepared plan too.

## Compare work as well as time

Record sorts, buffer counts and repeated execution times for each setup. Verify the same IDs in the same order. Measure inserts and status transitions before committing to an extra index.

See the PostgreSQL guides to [multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html) and [EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html). The other half of the design is [recovering the kitchen display after a disconnect](/en/blog/websocket-cafe-orders/).
