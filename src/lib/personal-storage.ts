export const PERSONAL_STORAGE_HOSTS: readonly string[] = [
  "drive.google.com",
  "docs.google.com",
  "drive.usercontent.google.com",
  "googleusercontent.com",
  "dropbox.com",
  "dropboxusercontent.com",
  "onedrive.live.com",
  "1drv.ms",
  "1drv.com",
  "sharepoint.com",
  "icloud.com",
  "box.com",
];

export function isPersonalStorage(url: string): boolean {
  const host = new URL(url).hostname.replace(/\.$/, "");
  return PERSONAL_STORAGE_HOSTS.some(
    (listed) => host === listed || host.endsWith(`.${listed}`),
  );
}
