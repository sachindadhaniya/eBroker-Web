// Raw Web Push service worker — no Firebase SDK here on purpose.
// Firebase's compat SW library auto-displays a notification internally when
// the payload has a top-level "notification" key, AND our own handler used to
// show one too — that caused every background push to show twice. A plain
// `push` listener is the only code path that ever calls showNotification, so
// there's exactly one notification per push regardless of payload shape.

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch (error) {
    return;
  }

  event.waitUntil(handlePush(payload));
});

async function handlePush(payload) {
  try {
    const title = payload.notification?.title || payload.data?.title || "Notification";
    const targetOrigin = self.location.origin;

    let clickAction = targetOrigin;
    if (payload?.data?.chat_message_type) {
      clickAction += `/user/chat?propertyId=${payload.data.property_id}&userId=${payload.data.sender_id}`;
    } else if (payload?.data?.url) {
      clickAction = new URL(payload.data.url, targetOrigin).toString();
    }

    const notificationOptions = {
      body: payload.notification?.body || payload.data?.body,
      icon: payload.data?.property_title_image || payload.data?.icon || payload.notification?.icon || "/favicon.ico",
      image: payload.notification?.image || payload.data?.image,
      requireInteraction: true,
      data: {
        url: clickAction,
      },
    };

    // Relay to open tabs so chat UI can live-update without a reload.
    const clientList = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    });

    clientList.forEach((client) => {
      client.postMessage({
        type: "NOTIFICATION_RECEIVED",
        payload,
      });
    });

    await self.registration.showNotification(title, notificationOptions);
  } catch (error) {
    console.error("Push event error:", error);
  }
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(handleNotificationClick(event));
});

async function handleNotificationClick(event) {
  try {
    const targetUrl = event.notification.data?.url || self.location.origin;

    const clientList = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    });

    for (const client of clientList) {
      if ("focus" in client) {
        await client.navigate(targetUrl).catch(() => { });
        return client.focus();
      }
    }

    if (self.clients.openWindow) {
      return self.clients.openWindow(targetUrl);
    }
  } catch (error) {
    console.error("Notification click error:", error);

    if (self.clients.openWindow) {
      return self.clients.openWindow(
        event.notification.data?.url || self.location.origin,
      );
    }
  }
}
