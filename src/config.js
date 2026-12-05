// Course configuration. Nothing secret lives here: the app never holds a token.
export const COURSE = { id: 'cabinet', name: 'Cabinet Lab', short: 'Cabinet', url: 'https://snydergj.github.io/control-cabinet-trainer/' };

// "Report an issue" (style guide section 10). The button is built but stays hidden until the shared endpoint exists.
// The endpoint is a Cloudflare Worker that files the issue in the private tracker; the browser only POSTs JSON to it.
// To switch it on: set enabled to true and endpoint to the Worker URL. No GitHub token ever goes in course code.
export const FEEDBACK = { enabled: false, endpoint: '', maxScreenshotBytes: 2 * 1024 * 1024 };
