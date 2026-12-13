---
title: "WebSocket café orders that survive a Wi-Fi outage"
slug: "websocket-cafe-orders"
category: "Backend"
description: "Design a real-time kitchen display with idempotent submissions, a transactional outbox, versioned events and reliable recovery after reconnecting."
excerpt: "The cashier taps submit twice after losing Wi-Fi. Should the barista make one cappuccino or two?"
cover: "orders"
alt: "An orange espresso cup and order bell connected by light trails"
tags: ["WebSocket","SQL","Real-time"]
date: "2026-12-13T22:28:00Z"
featured: false
faq: [{"q":"Does WebSocket guarantee delivery after a disconnect?","a":"A connection preserves message order while it is alive. Recovery requires application-level state, versioning or a replay mechanism."}]
---

A customer orders a cappuccino. The cashier presses submit and the tablet loses Wi-Fi. The server may have missed the request or saved it just before the response disappeared. The cashier sees the same spinner either way.

## Give each purchase intent an identity

Create a request ID when the cashier confirms the cart. Persist it alongside the pending items. Reuse it for retries. A customer who asks for another identical drink creates a new intent and gets a new ID.

~~~sql
CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  shop_id bigint NOT NULL,
  request_id uuid NOT NULL,
  items jsonb NOT NULL,
  status text NOT NULL DEFAULT 'queued',
  version integer NOT NULL DEFAULT 1,
  UNIQUE (shop_id, request_id)
);
~~~

After validating shop access and items, insert with `ON CONFLICT (shop_id, request_id) DO NOTHING RETURNING id`. If no ID comes back, read the matching row in the next statement. Under Read Committed that second statement can see the concurrent commit. Return the original result for the same items. Reject a conflicting payload.

## Close the gap between commit and broadcast

If the process stops immediately after committing, the kitchen may miss a paid order. Record a creation event in an outbox table in the same transaction as the new row. A worker publishes pending events and marks them sent. A retry of an existing order creates no new event.

A crash after publication can deliver the same event twice. Include a full order state and a monotonically increasing version in each message.

~~~js
const orders = new Map();

function applyOrder(order) {
  const previous = orders.get(order.id);
  if (previous && previous.version >= order.version) return;
  orders.set(order.id, order);
  renderTicket(order);
}
~~~

Update the ticket keyed by order ID. When a ticket closes, remove the visible card and retain its version to prevent an old event from reopening it.

## Subscribe before fetching the shift

A snapshot followed by a subscription leaves a gap. For a small café, subscribe to the authorized shop channel, wait for confirmation and buffer incoming messages. Fetch the complete current shift including closed tickets and versions. Replace local state, fold in buffered messages with the same version check, then switch to live updates.

If the connection drops during that procedure, discard the stale response and start over. Keep a syncing indicator visible until recovery completes.

## Rehearse three failures

Drop the first response after commit and retry the same ID. Expect one row. Deliver version three before version two. Expect version three on screen. Close a ticket while the display is offline. It should disappear on reconnect.

Read the [WebSocket reference](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) and the [transactional outbox pattern](https://microservices.io/patterns/data/transactional-outbox.html). For slow shift snapshots, see the [PostgreSQL index walkthrough](/en/blog/postgresql-composite-index/).
