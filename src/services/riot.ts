import axios from 'axios';
import * as cheerio from 'cheerio';
import { SummonerProfile, ChampionStat } from '@/types';

// --- Types & Mappings ---

const REGION_MAPPING: Record<string, { platform: string; region: string }> = {
  KR: { platform: 'kr', region: 'asia' },
  NA: { platform: 'na1', region: 'americas' },
  EUW: { platform: 'euw1', region: 'europe' },
  EUNE: { platform: 'eune1', region: 'europe' },
  JP: { platform: 'jp1', region: 'asia' },
  // Add others as needed
};

// --- Main Function ---

export async function getSummonerProfile(gameName: string, tagLine: string, region: string): Promise<SummonerProfile | null> {
  console.log(`🔍 Fetching profile for ${gameName} #${tagLine} (${region})...`);

  // 1. Try Riot API First
  try {
    if (process.env.RIOT_API_KEY) {
        console.log('🚀 Attempting Riot API connection...');
        const apiData = await fetchFromRiotAPI(gameName, tagLine, region);
        if (apiData) {
            console.log('✅ Riot API Success');
            return apiData;
        }
    } else {
        console.log('⚠️ No RIOT_API_KEY found. Skipping API.');
    }
  } catch (error) {
    console.error('❌ Riot API Failed (Falling back to crawler):', extractErrorMessage(error));
  }

  // 2. Fallback to Crawler
  console.log('🕷️ Falling back to OP.GG Crawler...');
  return await crawlOpGG(gameName, tagLine, region);
}

// --- Riot API Implementation ---

async function fetchFromRiotAPI(gameName: string, tagLine: string, regionKey: string): Promise<SummonerProfile | null> {
    const apiKey = process.env.RIOT_API_KEY;
    const mapping = REGION_MAPPING[regionKey.toUpperCase()];
    if (!mapping) throw new Error('Invalid Region');

    const { platform, region } = mapping;
    const headers = { 'X-Riot-Token': apiKey };

    // 1. Account V1 (Get PUUID)
    const accountUrl = `https://${region}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
    const { data: account } = await axios.get(accountUrl, { headers });
    const puuid = account.puuid;

    // 2. Summoner V4 (Get ID, Icon, Level)
    const summonerUrl = `https://${platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${puuid}`;
    const { data: summoner } = await axios.get(summonerUrl, { headers });

    // 3. League V4 (Get Rank Stats - by PUUID)
    // Note: Official docs say by-summoner is standard, but we confirmed by-puuid works for League V4 entries
    const leagueUrl = `https://${platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${puuid}`;
    const { data: leagues } = await axios.get(leagueUrl, { headers });

    // Strategy: Prioritize Ranked Solo > Ranked Flex > Others
    let rankEntry = leagues.find((l: any) => l.queueType === 'RANKED_SOLO_5x5');
    
    // Fallback to Flex if Solo is not available
    if (!rankEntry) {
        rankEntry = leagues.find((l: any) => l.queueType === 'RANKED_FLEX_SR');
    }
    
    let tier = 'UNRANKED';
    let rank = '';
    let leaguePoints = 0;
    let wins = 0;
    let losses = 0;
    let winRate = 0;

    if (rankEntry) {
        tier = rankEntry.tier;
        rank = rankEntry.rank;
        leaguePoints = rankEntry.leaguePoints;
        wins = rankEntry.wins;
        losses = rankEntry.losses;
        winRate = Math.round((wins / (wins + losses)) * 100);
    }

    // 4. Champion Mastery V4 (Get Top Champions)
    const masteryUrl = `https://${platform}.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/${puuid}/top?count=3`;
    const { data: masteries } = await axios.get(masteryUrl, { headers });

    // Helper: Fetch Champion Name from DDragon (Cache this in production!)
    const ddragonVer = '14.23.1';
    const { data: ddragon } = await axios.get(`https://ddragon.leagueoflegends.com/cdn/${ddragonVer}/data/en_US/champion.json`);
    const champions: Record<string, any> = ddragon.data;

    const topChampions: ChampionStat[] = masteries.map((m: any) => {
        const champ = Object.values(champions).find((c: any) => c.key == m.championId);
        return {
            championId: m.championId,
            championName: champ ? champ.id : 'Unknown', // ID like "Ahri" is used for images
            gamesPlayed: 0, // Mastery API doesn't give games played easily, strictly points
            wins: 0, // Mastery doesn't give wins
            kda: 0
        };
    });

    return {
        puuid: summoner.puuid,
        id: summoner.id,
        accountId: summoner.accountId,
        name: gameName,
        tagLine: tagLine,
        profileIconId: summoner.profileIconId,
        summonerLevel: summoner.summonerLevel,
        tier,
        rank,
        leaguePoints,
        wins,
        losses,
        winRate,
        topChampions,
        recentMatches: [],
        updatedAt: new Date(),
    };
}


// --- Crawler Implementation (Fallback) ---

async function crawlOpGG(gameName: string, tagLine: string, region: string): Promise<SummonerProfile | null> {
  try {
    const regionCode = region.toLowerCase();
    const encodedName = encodeURIComponent(gameName);
    const encodedTag = encodeURIComponent(tagLine);
    const url = `https://www.op.gg/summoners/${regionCode}/${encodedName}-${encodedTag}`;

    console.log('🕷️ Crawling OP.GG:', url);

    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    const $ = cheerio.load(data);
    const ogDescription = $('meta[property="og:description"]').attr('content');
    
    if (!ogDescription) throw new Error('Meta description not found.');

    const parts = ogDescription.split(' / ');
    
    let tier = 'UNRANKED';
    let rank = '';
    let leaguePoints = 0;
    let wins = 0;
    let losses = 0;
    let winRate = 0;
    let summonerLevel = 0;
    const topChampions: ChampionStat[] = [];

    // Level parsing
    const levelPart = parts.find(p => p.includes('Lv.'));
    if (levelPart) {
        const match = levelPart.match(/Lv\.\s*(\d+)/);
        if (match) summonerLevel = parseInt(match[1]);
    }

    // Tier parsing
    const potentialTierPart = parts[1];
    if (potentialTierPart && !potentialTierPart.includes('Lv.') && potentialTierPart !== 'Unranked') {
        const tierMatch = potentialTierPart.match(/([a-zA-Z]+)\s*(\d*)/); 
        if (tierMatch) {
            tier = tierMatch[1].toUpperCase();
            rank = tierMatch[2] || '';
        }
        const lpMatch = potentialTierPart.match(/(\d+)LP/);
        if (lpMatch) leaguePoints = parseInt(lpMatch[1]);
    }

    // Stats parsing
    const statsPart = parts.find(p => p.includes('Win') && p.includes('Lose'));
    if (statsPart) {
        const winsMatch = statsPart.match(/(\d+)Win/);
        const lossesMatch = statsPart.match(/(\d+)Lose/);
        const winRateMatch = statsPart.match(/Win rate (\d+)%/);

        if (winsMatch) wins = parseInt(winsMatch[1]);
        if (lossesMatch) losses = parseInt(lossesMatch[1]);
        if (winRateMatch) winRate = parseInt(winRateMatch[1]);
    }

    // Champions parsing
    parts.forEach(part => {
        if (part.includes(' - ') && (part.includes('%') || part.includes('Win'))) {
             const champStrings = part.split(', ');
             champStrings.slice(0, 3).forEach((str) => {
                const nameMatch = str.split(' - ')[0];
                const champName = nameMatch.trim();
                let cWins = 0;
                const cWinsMatch = str.match(/(\d+)Win/);
                if (cWinsMatch) cWins = parseInt(cWinsMatch[1]);

                if (champName) {
                     topChampions.push({
                        championId: 0,
                        championName: champName,
                        gamesPlayed: 0,
                        wins: cWins,
                        kda: 0
                    });
                }
             });
        }
    });

    // Fallback for Icon/Level from DOM
    let profileIconId = 0;
    const iconImg = $('img[src*="profileIcon"]').first();
    if (iconImg.length) {
        const match = (iconImg.attr('src') || '').match(/profileIcon\/(\d+)/);
        if (match) profileIconId = parseInt(match[1]);
    }

    const fakeId = `crawled-${gameName}-${tagLine}`;

    return {
      puuid: fakeId,
      id: fakeId,
      accountId: fakeId,
      name: gameName,
      tagLine: tagLine,
      profileIconId,
      summonerLevel,
      tier,
      rank,
      leaguePoints,
      wins,
      losses,
      winRate,
      topChampions,
      recentMatches: [],
      updatedAt: new Date(),
    };

  } catch (error) {
    console.error('Crawler Failed:', extractErrorMessage(error));
    return null;
  }
}

function extractErrorMessage(error: any): string {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.status?.message || error.message;
    }
    return error instanceof Error ? error.message : 'Unknown error';
}
