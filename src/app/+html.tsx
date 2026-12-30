import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

import { appLine, appName } from '@/content/app';
import { colors } from '@/theme';

const css = `
body{background-color:${colors.background}}
:focus-visible{outline:3px solid ${colors.focusRing};outline-offset:2px}
h1:focus{outline:none}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
`;

// The page around the app on web. viewport-fit=cover lets us see the iPhone's safe areas.
export default function Root({ children }: PropsWithChildren) {
  // Expo SDK 58 passes the app's styles and scripts through here; all four must be rendered.
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <title>{`${appName}: ${appLine.charAt(0).toLowerCase()}${appLine.slice(1)}`}</title>
        <meta name="description" content={`${appLine}. Choose up to three crystals and do one small thing. No streaks, nothing to catch up on.`} />
        {/* scripts/make-installable.mjs writes the manifest after each build. */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content={appName} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={colors.background} />
        <ScrollViewStyleReset />
        <style>{css}</style>
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
