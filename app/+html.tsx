import { ScrollViewStyleReset } from "expo-router/html";
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <script
          dangerouslySetInnerHTML={{ __html: suppressResponderWarnings }}
        />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: responsiveBackground }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const suppressResponderWarnings = `
(function() {
  const shouldSuppress = function(message) {
    return typeof message === 'string' &&
      (message.includes('Unknown event handler property') ||
       message.includes('onStartShouldSetResponder') ||
       message.includes('onMoveShouldSetResponder') ||
       message.includes('onResponderTerminate') ||
       message.includes('onResponderTerminationRequest') ||
       message.includes('onResponderGrant') ||
       message.includes('onResponderReject') ||
       message.includes('onResponderMove') ||
       message.includes('onResponderRelease') ||
       message.includes('It will be ignored'));
  };
  
  const originalWarn = console.warn;
  console.warn = function(...args) {
    if (shouldSuppress(args[0])) {
      return;
    }
    originalWarn.apply(console, args);
  };
  
  const originalError = console.error;
  console.error = function(...args) {
    if (shouldSuppress(args[0])) {
      return;
    }
    originalError.apply(console, args);
  };
})();
`;

const responsiveBackground = `
body {
  background-color: #fff;
}
@media (prefers-color-scheme: dark) {
  body {
    background-color: #000;
  }
}`;
