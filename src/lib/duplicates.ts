export interface DuplicateCheckable {
  whatsapp: string;
  eventDate: string;
}

export function markPossibleDuplicates<T extends DuplicateCheckable>(
  leads: T[]
): Array<T & { isPossibleDuplicate: boolean }> {
  const counts = new Map<string, number>();

  for (const lead of leads) {
    const key = `${lead.whatsapp}::${lead.eventDate}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return leads.map((lead) => {
    const key = `${lead.whatsapp}::${lead.eventDate}`;
    return {
      ...lead,
      isPossibleDuplicate: (counts.get(key) ?? 0) > 1,
    };
  });
}
