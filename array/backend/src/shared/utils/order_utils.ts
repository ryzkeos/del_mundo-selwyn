export function dated_number(prefix: string, iso: string, id: number): string {
  return `${prefix}-${iso.slice(0, 10).replaceAll("-", "")}-${String(id).padStart(6, "0")}`;
}
