export type TemplateId = 'starter' | 'blank';

export const TEMPLATES: Record<TemplateId, { label: string; hint: string; files: Record<string, string> }> = {
  starter: {
    label: 'Web starter',
    hint: 'index.html, style.css, script.js',
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Page</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main class="card">
      <h1>Hello, DevStudio</h1>
      <p id="count">Taps: 0</p>
      <button id="tap">Tap me</button>
    </main>
    <script src="script.js"></script>
  </body>
</html>
`,
      'style.css': `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #000;
  color: #fff;
  font-family: system-ui, sans-serif;
}

.card {
  padding: 32px;
  border: 1px solid #333;
  border-radius: 16px;
  text-align: center;
}

button {
  padding: 12px 24px;
  border: 0;
  border-radius: 10px;
  background: #fff;
  color: #000;
  font-size: 16px;
  font-weight: 600;
}
`,
      'script.js': `let taps = 0;

document.getElementById("tap").addEventListener("click", () => {
  taps += 1;
  document.getElementById("count").textContent = "Taps: " + taps;
  console.log("Tapped", taps);
});
`,
    },
  },
  blank: {
    label: 'Blank',
    hint: 'Just an empty index.html',
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Untitled</title>
  </head>
  <body>

  </body>
</html>
`,
    },
  },
};