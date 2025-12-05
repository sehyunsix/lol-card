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
    console.log('--- Testing Riot API Connection ---');
    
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
        console.log(`   GET ${accountUrl}`);
        
        const accountRes = await axios.get(accountUrl, { headers });
        const puuid = accountRes.data.puuid;
        console.log(`✅ PUUID: ${puuid}`);

        // 2. Summoner V4
        console.log(`\n2. Fetching Summoner via Summoner V4...`);
        const summonerUrl = `https://${platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${puuid}`;
        console.log(`   GET ${summonerUrl}`);
        
        const summonerRes = await axios.get(summonerUrl, { headers });
        const summonerId = summonerRes.data.id;
        console.log(`✅ Summoner ID: ${summonerId}`);
        console.log(`   Level: ${summonerRes.data.summonerLevel}`);

        // 3. League V4
        console.log(`\n3. Fetching League Stats via League V4...`);
        const leagueUrl = `https://${platform}.api.riotgames.com/lol/league/v4/entries/by-summoner/${summonerId}`;
        console.log(`   GET ${leagueUrl}`);
        
        const leagueRes = await axios.get(leagueUrl, { headers });
        console.log(`✅ League Entries Found: ${leagueRes.data.length}`);
        if (leagueRes.data.length > 0) {
            console.log(JSON.stringify(leagueRes.data, null, 2));
        } else {
            console.log('   (No Ranked Data - Unranked)');
        }

        // 4. Mastery V4
        console.log(`\n4. Fetching Masteries via Champion Mastery V4...`);
        const masteryUrl = `https://${platform}.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/${puuid}/top?count=3`;
        console.log(`   GET ${masteryUrl}`);
        
        const masteryRes = await axios.get(masteryUrl, { headers });
        console.log(`✅ Top Champions Found: ${masteryRes.data.length}`);
        console.log(JSON.stringify(masteryRes.data, null, 2));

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

