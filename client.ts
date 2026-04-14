@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 225 20% 5%;
    --foreground: 228 20% 93%;

    --card: 225 18% 10%;
    --card-foreground: 228 20% 93%;

    --popover: 225 18% 10%;
    --popover-foreground: 228 20% 93%;

    --primary: 235 86% 65%;
    --primary-foreground: 0 0% 100%;

    --secondary: 225 15% 14%;
    --secondary-foreground: 228 20% 93%;

    --muted: 225 12% 18%;
    --muted-foreground: 225 10% 55%;

    --accent: 225 15% 14%;
    --accent-foreground: 228 20% 93%;

    --destructive: 0 72% 51%;
    --destructive-foreground: 0 0% 100%;

    --success: 145 50% 36%;
    --success-foreground: 0 0% 100%;

    --warning: 42 100% 47%;
    --warning-foreground: 0 0% 10%;

    --info: 235 86% 65%;
    --info-foreground: 0 0% 100%;

    --border: 225 14% 22%;
    --input: 225 14% 22%;
    --ring: 235 86% 65%;

    --radius: 0.625rem;

    --sidebar-background: 225 18% 8%;
    --sidebar-foreground: 225 10% 55%;
    --sidebar-primary: 235 86% 65%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 225 15% 14%;
    --sidebar-accent-foreground: 228 20% 93%;
    --sidebar-border: 225 14% 22%;
    --sidebar-ring: 235 86% 65%;
  }
}

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: hsl(var(--secondary)); }
  ::-webkit-scrollbar-thumb { background: hsl(var(--border)); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: hsl(var(--muted-foreground)); }
}
