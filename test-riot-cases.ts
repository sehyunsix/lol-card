import { getSummonerProfile } from './src/services/riot.ts';

async function test() {
  const testCases = [
    { name: '배고파급식먹자', tag: 'KR1', region: 'KR' },
    { name: '행복하주김병자', tag: '김병주', region: 'KR' }
  ];

  console.log('🚀 Starting Crawler / API Test...\n');

  for (const testCase of testCases) {
    console.log(`---------------------------------------------------`);
    console.log(`🔍 Testing: ${testCase.name} #${testCase.tag} (${testCase.region})`);
    
    try {
      const profile = await getSummonerProfile(testCase.name, testCase.tag, testCase.region);
      
      if (profile) {
        console.log('✅ Result Success:');
        console.log(`   Name: ${profile.name} #${profile.tagLine}`);
        console.log(`   Tier: ${profile.tier} ${profile.rank} (${profile.leaguePoints} LP)`);
        console.log(`   Win Rate: ${profile.winRate}% (${profile.wins}W / ${profile.losses}L)`);
        console.log(`   Champions: ${profile.topChampions.map(c => c.championName).join(', ')}`);
      } else {
        console.log('❌ Result Failed: Profile is null');
      }
    } catch (error) {
      console.error('❌ Error:', error);
    }
    console.log(`---------------------------------------------------\n`);
  }
}

test();
