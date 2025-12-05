const { getSummonerProfile } = require('./src/services/riot');

// Mock environment variables since we are running this directly with node
// REPLACE THIS WITH YOUR ACTUAL KEY FOR TESTING
process.env.RIOT_API_KEY = process.env.RIOT_API_KEY || 'RGAPI-YOUR-KEY-HERE'; 

async function testRiotAPI() {
  console.log('🔑 Testing with Key:', process.env.RIOT_API_KEY ? 'Key Present' : 'Key Missing');

  const gameName = 'Hide on bush';
  const tagLine = 'KR1';
  const region = 'KR';

  console.log(`\n🔍 Fetching profile for ${gameName} #${tagLine} (${region})...`);

  try {
    const profile = await getSummonerProfile(gameName, tagLine, region);

    if (profile) {
      console.log('\n✅ Success! Profile Found:');
      console.log('------------------------------------------------');
      console.log(`Name: ${profile.name} #${profile.tagLine}`);
      console.log(`Tier: ${profile.tier} ${profile.rank} (${profile.leaguePoints} LP)`);
      console.log(`Win Rate: ${profile.winRate.toFixed(1)}% (${profile.wins}W / ${profile.losses}L)`);
      console.log(`Top Champs: ${profile.topChampions.map(c => c.championName).join(', ')}`);
      console.log('------------------------------------------------');
    } else {
      console.log('\n❌ Failed: Profile returned null (Check logs above for specific API error)');
    }
  } catch (error) {
    console.error('\n❌ Unhandled Error:', error);
  }
}

testRiotAPI();

