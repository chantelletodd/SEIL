import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

import { colors } from '@/theme';

// The page around the app on web. viewport-fit=cover lets us see the iPhone's safe areas.
export default function Root({ children }: PropsWithChildren) {
  // Expo SDK 58 passes the app's styles and scripts through here; all four must be rendered.
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <title>Séil</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={colors.background} />
        <ScrollViewStyleReset />
        <style>{`body{background-color:${colors.background}}`}</style>
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
