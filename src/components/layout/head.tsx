import appConfig from "@/lib/core/config";
import { AppConst } from "@/lib/core/types/types";

// Runs before the first paint, so a visitor who chose dark never sees a light flash.
const THEME_SCRIPT = `(function(){var t="light";try{if(localStorage.getItem("${AppConst.THEME_KEY}")==="dark")t="dark"}catch(e){}document.documentElement.dataset.theme=t})()`;

// The same for the accessibility settings: classes on <html>, saved by useAccessibility.
const A11Y_SCRIPT = `(function(){try{var c=JSON.parse(localStorage.getItem("${AppConst.A11Y_KEY}")||"[]");c.forEach(function(n){if(/^[a-z0-9-]+$/.test(n))document.documentElement.classList.add(n)})}catch(e){}})()`;

export default function Head() {
  const urls = [
    ...new Set(
      [appConfig.SERVER_URL, appConfig.STORAGE_URL].filter(
        (url): url is string => Boolean(url),
      ),
    ),
  ];

  return (
    <>
      {urls.flatMap((url) => [
        <link
          key={`preconnect-${url}`}
          rel="preconnect"
          href={url}
          crossOrigin="anonymous"
        />,
        <link key={`dns-prefetch-${url}`} rel="dns-prefetch" href={url} />,
      ])}

      <script
        id="theme-script"
        dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
      />
      <script
        id="a11y-script"
        dangerouslySetInnerHTML={{ __html: A11Y_SCRIPT }}
      />
    </>
  );
}
