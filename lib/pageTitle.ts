/** Page title from the URL. Skips record ids, so nobody sees a UUID as a title. */
export function getPageTitle(pathname: string) {
  const segments = pathname.split("/").filter(Boolean)
  const segment = segments
    .slice(1)
    .reverse()
    .find((part) => !/\d/.test(part))

  return (segment ?? "dashboard")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}
