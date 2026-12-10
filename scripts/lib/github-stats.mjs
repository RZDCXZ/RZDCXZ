const GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';

const STATS_QUERY = `
query($login: String!) {
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100) {
      totalCount
      nodes {
        name
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}
`;

export function aggregateStats(rawUser) {
  const repos = rawUser?.repositories?.nodes ?? [];
  const publicRepos = rawUser?.repositories?.totalCount ?? repos.length;
  const totalStars = repos.reduce((sum, repo) => sum + (repo?.stargazerCount ?? 0), 0);

  const calendar = rawUser?.contributionsCollection?.contributionCalendar;
  const totalContributions = calendar?.totalContributions ?? 0;
  const weeks = calendar?.weeks ?? [];

  const allDays = weeks.flatMap((week) => week?.contributionDays ?? []);
  let longestStreak = 0;
  let running = 0;
  for (const day of allDays) {
    if ((day?.contributionCount ?? 0) > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  if (allDays.length > 0) {
    let idx = allDays.length - 1;
    if ((allDays[idx]?.contributionCount ?? 0) === 0 && idx > 0) {
      idx -= 1;
    }
    while (idx >= 0 && (allDays[idx]?.contributionCount ?? 0) > 0) {
      currentStreak += 1;
      idx -= 1;
    }
  }

  const monthBuckets = new Map();
  for (const day of allDays) {
    const dateStr = typeof day?.date === 'string' ? day.date : '';
    const monthKey = dateStr.length >= 7 ? dateStr.slice(0, 7) : 'unknown';
    monthBuckets.set(monthKey, (monthBuckets.get(monthKey) ?? 0) + (day?.contributionCount ?? 0));
  }
  const orderedMonths = [...monthBuckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, total]) => total);
  const last12Months = orderedMonths.slice(-12);
  const monthlySeries =
    last12Months.length < 12
      ? [...Array(12 - last12Months.length).fill(0), ...last12Months]
      : last12Months;

  const langMap = new Map();
  for (const repo of repos) {
    const edges = repo?.languages?.edges ?? [];
    for (const edge of edges) {
      const name = edge?.node?.name;
      const size = Number(edge?.size ?? 0);
      if (!name || !Number.isFinite(size) || size <= 0) continue;
      const existing = langMap.get(name);
      if (existing) {
        existing.bytes += size;
      } else {
        langMap.set(name, {
          name,
          color: edge?.node?.color || '#64748B',
          bytes: size,
        });
      }
    }
  }

  const sortedLangs = [...langMap.values()].sort((a, b) => b.bytes - a.bytes);
  const totalBytes = sortedLangs.reduce((sum, item) => sum + item.bytes, 0);
  const topLanguages =
    totalBytes > 0
      ? sortedLangs.slice(0, 5).map((item) => ({
          name: item.name,
          color: item.color,
          percent: Math.max(0.1, Number(((item.bytes / totalBytes) * 100).toFixed(1))),
        }))
      : [];

  return {
    totalContributions,
    publicRepos,
    totalStars,
    currentStreak,
    longestStreak,
    monthlySeries,
    topLanguages,
  };
}

export async function fetchGitHubStats({ username, token, fetchImpl = fetch }) {
  if (!username) throw new Error('GitHub username is required');
  if (!token) throw new Error('GitHub token is required');

  const response = await fetchImpl(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'RZDCXZ-profile-generator',
    },
    body: JSON.stringify({
      query: STATS_QUERY,
      variables: { login: username },
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL request failed with HTTP ${response.status}`);
  }

  const json = await response.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  if (!json.data?.user) {
    throw new Error(`GitHub user not found: ${username}`);
  }

  return aggregateStats(json.data.user);
}
