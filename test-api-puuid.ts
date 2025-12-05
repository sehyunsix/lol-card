require('dotenv').config();
const axios = require('axios');

// Configuration
const API_KEY = process.env.RIOT_API_KEY;
const REGION = 'KR';
const GAME_NAME = '배고파급식먹자';
const TAG_LINE = 'KR1';

// Mapping
const MAPPING = {
    KR: { platform: 'kr', region: 'asia' },
    NA: { platform: 'na1', region: 'americas' },
    EUW: { platform: 'euw1', region: 'europe' },
};

async function testRiotAPI() {
    console.log('--- Testing Riot API Connection (League by PUUID?) ---');
    
    if (!API_KEY) {
        console.error('❌ No RIOT_API_KEY found in .env');
        return;
    }
    console.log(`🔑 API Key found: ${API_KEY.substring(0, 5)}...`);

    const { platform, region } = MAPPING[REGION];
    const headers = { 'X-Riot-Token': API_KEY };

    try {
        // 1. Account V1
        console.log(`\n1. Fetching PUUID via Account V1...`);
        const accountUrl = `https://${region}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(GAME_NAME)}/${encodeURIComponent(TAG_LINE)}`;
        const accountRes = await axios.get(accountUrl, { headers });
        const puuid = accountRes.data.puuid;
        console.log(`✅ PUUID: ${puuid}`);

        // 2. Test League V4 by PUUID (User Suggestion)
        // Docs say: /lol/league/v4/entries/by-summoner/{encryptedSummonerId} is standard.
        // Let's try the suggested /lol/league/v4/entries/by-puuid/{encryptedPUUID}
        console.log(`\n2. Fetching League Stats via League V4 (by-puuid endpoint)...`);
        const leagueUrl = `https://${platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${puuid}`;
        console.log(`   GET ${leagueUrl}`);
        
        const leagueRes = await axios.get(leagueUrl, { headers });
        console.log(`✅ League Entries Found: ${leagueRes.data.length}`);
        if (leagueRes.data.length > 0) {
            console.log(JSON.stringify(leagueRes.data, null, 2));
        } else {
            console.log('   (No Ranked Data - Unranked)');
        }

    } catch (error) {
        console.error('\n❌ API Request Failed!');
        if (axios.isAxiosError(error)) {
            console.error(`   Status: ${error.response?.status} ${error.response?.statusText}`);
            console.error(`   Message: ${JSON.stringify(error.response?.data)}`);
            console.error(`   URL: ${error.config?.url}`);
        } else {
            console.error(error);
        }
    }
}

testRiotAPI();


