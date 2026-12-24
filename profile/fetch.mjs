import { readFile, writeFile, mkdir } from 'node:fs/promises';

const token = process.env.GITHUB_TOKEN;
if (!token) { console.log('No GITHUB_TOKEN, so no data was fetched.'); process.exit(0); }
const { username } = JSON.parse(await readFile(new URL('config.json', import.meta.url)));

const query = `query($login: String!) { user(login: $login) {
  repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
    totalCount nodes { stargazerCount languages(first: 12) { edges { size node { name } } } } }
  contributionsCollection {
    totalCommitContributions totalPullRequestContributions totalIssueContributions
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
  body: JSON.stringify({ query, variables: { login: username } }),
});
const body = await res.json();
if (!res.ok || body.errors) throw new Error(JSON.stringify(body.errors ?? body));

const u = body.data.user, c = u.contributionsCollection;
const skip = new Set(['Jupyter Notebook', 'HTML', 'CSS', 'SCSS']);
const languages = {};
for (const repo of u.repositories.nodes)
  for (const { size, node } of repo.languages.edges)
    if (!skip.has(node.name)) languages[node.name] = (languages[node.name] ?? 0) + size;

await mkdir(new URL('data/', import.meta.url), { recursive: true });
await writeFile(new URL('data/github.json', import.meta.url), JSON.stringify({
  commits: c.totalCommitContributions, prs: c.totalPullRequestContributions, issues: c.totalIssueContributions,
  stars: u.repositories.nodes.reduce((n, r) => n + r.stargazerCount, 0), repos: u.repositories.totalCount,
  languages, total: c.contributionCalendar.totalContributions,
  days: c.contributionCalendar.weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount])),
}));
console.log('Saved profile/data/github.json');
