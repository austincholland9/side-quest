/** "Jess invited you and 3 others" (the quest title follows on its own line). */
export function inviteHeadline(name: string, others: number): string {
  if (others <= 0) return `${name} invited you`;
  return `${name} invited you and ${others} ${others === 1 ? "other" : "others"}`;
}

/** Share sheet text for a quest link, e.g. "Jess invited you: Board game night". */
export function questShareText(hostName: string, title: string, invitedCount: number): string {
  const others = Math.max(0, invitedCount - 1);
  const who = others > 0 ? `you and ${others} ${others === 1 ? "other" : "others"}` : "you";
  return `${hostName} invited ${who}: ${title}`;
}
