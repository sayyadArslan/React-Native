// Single source for the in-app privacy policy. Edit the contact email before publishing.
export const PRIVACY = {
  app: 'DevStudio',
  updated: 'December 6, 2026',
  contact: 'your-email@example.com',
  sections: [
    { title: 'Overview', body: 'DevStudio is an offline code editor for HTML, CSS, JavaScript and JSON. This policy explains what happens to your data when you use the app. The short version: DevStudio does not collect, transmit or sell any personal data.' },
    { title: 'Information we collect', body: 'None. DevStudio has no user accounts, no sign-in, no analytics, no advertising and no crash-reporting service. We do not receive your code, files, device identifiers or usage data.' },
    { title: 'Data stored on your device', body: "Your projects and files are saved in the app's private storage on your device. Your preferences (font size, tab size, word wrap, line numbers, auto save) are saved locally with AsyncStorage. This data never leaves your device unless you choose to export or share a file yourself." },
    { title: 'Permissions', body: "DevStudio requests no special permissions. When you import a file, Android or iOS shows its own file picker and the app only receives the files you select. When you export a file, the system share sheet opens and you decide where it goes. The app does not access your camera, microphone, location, contacts or photos." },
    { title: 'Internet use', body: 'The editor, formatter and search work fully offline. DevStudio itself makes no network requests. HTML Live Preview runs your own code inside an isolated web view. If your code loads external resources (for example images, fonts or APIs), those requests are made by your code and are subject to the policies of those third parties.' },
    { title: 'Third parties', body: 'DevStudio contains no advertising, analytics or tracking SDKs and shares no data with third parties.' },
    { title: 'Children', body: 'DevStudio does not knowingly collect personal information from anyone, including children under 13.' },
    { title: 'Deleting your data', body: 'You can delete any file or project inside the app. Uninstalling DevStudio removes all projects and settings stored by the app. Export the files you want to keep before uninstalling.' },
    { title: 'Security', body: "Because your data stays on your device, its protection depends on your device's own security (screen lock, encryption and backups)." },
    { title: 'Changes to this policy', body: 'If this policy changes, the updated version will be published in the app and the date above will be revised.' },
    { title: 'Contact', body: 'Questions about privacy: your-email@example.com' },
  ],
} as const;