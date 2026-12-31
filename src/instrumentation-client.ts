import * as Sentry from "@sentry/nextjs";
import { onlySafeParts } from "@/lib/safe-report";

// Off until NEXT_PUBLIC_SENTRY_DSN is set for the build. The app version is the commit that was built.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV,
    defaultIntegrations: false, // no breadcrumbs, replay, page addresses or browser details
    integrations: [Sentry.globalHandlersIntegration(), Sentry.dedupeIntegration()],
    dataCollection: { userInfo: false },
    sendClientReports: false,
    beforeSend: onlySafeParts,
  });
}
