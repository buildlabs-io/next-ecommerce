import { getRequestConfig } from "next-intl/server";

import appConfig from "@/lib/core/config";
import en from "./en.json";
import he from "./he.json";

type Messages = typeof en;

export const messages: Messages = appConfig.LOCAL.lang === "he" ? he : en;

export default getRequestConfig(() => ({
  locale: appConfig.LOCAL.lang,
  messages,
}));
