export type InheritanceInput = {
  estate: number;
  spouse: 'none' | 'husband' | 'wife';
  wives: number;
  sons: number;
  daughters: number;
  father: boolean;
  mother: boolean;
};

export type Share = {
  label: string;
  count: number;
  fraction: number; // total fraction of estate for this group
  amount: number;
  perPerson: number;
};

type Heir = { label: string; count: number; fraction: number; spouse?: boolean };

export function calculateInheritance(i: InheritanceInput): { shares: Share[]; notes: string[] } {
  const notes: string[] = [];
  const hasChildren = i.sons + i.daughters > 0;
  const heirs: Heir[] = [];

  let spouseFraction = 0;
  if (i.spouse === 'husband') {
    spouseFraction = hasChildren ? 1 / 4 : 1 / 2;
    heirs.push({ label: 'Husband', count: 1, fraction: spouseFraction, spouse: true });
  } else if (i.spouse === 'wife' && i.wives > 0) {
    spouseFraction = hasChildren ? 1 / 8 : 1 / 4;
    heirs.push({
      label: i.wives > 1 ? 'Wives' : 'Wife',
      count: i.wives,
      fraction: spouseFraction,
      spouse: true,
    });
  }

  if (i.mother) {
    let f = hasChildren ? 1 / 6 : 1 / 3;
    if (!hasChildren && i.father && spouseFraction > 0) {
      f = (1 - spouseFraction) / 3; // Umariyyatayn case
      notes.push("Mother gets 1/3 of the remainder after spouse's share.");
    }
    heirs.push({ label: 'Mother', count: 1, fraction: f });
  }

  if (i.father && hasChildren) heirs.push({ label: 'Father', count: 1, fraction: 1 / 6 });

  if (i.sons === 0 && i.daughters > 0) {
    heirs.push({
      label: i.daughters > 1 ? 'Daughters' : 'Daughter',
      count: i.daughters,
      fraction: i.daughters === 1 ? 1 / 2 : 2 / 3,
    });
  }

  const fixed = heirs.reduce((s, h) => s + h.fraction, 0);
  const residue = 1 - fixed;

  if (residue < -1e-9) {
    heirs.forEach((h) => (h.fraction = h.fraction / fixed));
    notes.push("Shares exceeded the estate, so all shares were reduced proportionally ('Awl).");
  } else if (residue > 1e-9) {
    if (i.sons > 0) {
      const weight = i.sons * 2 + i.daughters;
      heirs.push({ label: i.sons > 1 ? 'Sons' : 'Son', count: i.sons, fraction: (residue * i.sons * 2) / weight });
      if (i.daughters > 0) {
        heirs.push({
          label: i.daughters > 1 ? 'Daughters' : 'Daughter',
          count: i.daughters,
          fraction: (residue * i.daughters) / weight,
        });
      }
      notes.push('Remainder is split between sons and daughters (son gets double).');
    } else if (i.father) {
      const f = heirs.find((h) => h.label === 'Father');
      if (f) f.fraction += residue;
      else heirs.push({ label: 'Father', count: 1, fraction: residue });
      notes.push('Father receives the remainder.');
    } else {
      const non = heirs.filter((h) => !h.spouse);
      const nonTotal = non.reduce((s, h) => s + h.fraction, 0);
      if (nonTotal > 0) {
        non.forEach((h) => (h.fraction = (h.fraction * (nonTotal + residue)) / nonTotal));
        notes.push('Remaining estate is returned to blood relatives proportionally (Radd).');
      } else if (heirs.length > 0) {
        heirs[0].fraction += residue;
      }
    }
  }

  const shares: Share[] = heirs.map((h) => {
    const amount = h.fraction * i.estate;
    return { label: h.label, count: h.count, fraction: h.fraction, amount, perPerson: amount / h.count };
  });

  return { shares, notes };
}