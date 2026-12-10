import { contentStems, LEXICON } from "../chat/search/lexicon";

/** Broad departments include familiar titles; a specific job title keeps all its words. */
export function roleMatcher(role: string) {
  const broadRole = /^(salespeople|salespersons?|sellers?|sales team)$/i.test(role.trim()) ? "sales" : role;
  const words = contentStems(broadRole).join(" ");
  const department = LEXICON.find(entry => entry.kind === "role" && contentStems(entry.label).join(" ") === words);
  const alternatives = (department ? department.match ?? department.terms : [role])
    .map(term => contentStems(term).join(" ")).filter(Boolean);
  return (title: string) => {
    const padded = " " + contentStems(title).join(" ") + " ";
    return alternatives.some(phrase => padded.includes(" " + phrase + " "));
  };
}

const roleGroups = LEXICON.filter(entry => entry.kind === "role")
  .map(entry => ({ label: entry.label, matches: roleMatcher(entry.label) }));

/** An occupational group from a recorded title, never a claim of team membership. */
export function roleGroup(title: string | undefined) {
  return title ? roleGroups.find(group => group.matches(title))?.label : undefined;
}
