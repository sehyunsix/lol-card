import { getSummonerProfile } from './src/services/riot.ts';

async function test() {
  // Test case reported by user
  const name = '배고파급식먹자';
  const tag = 'KR1';
  const region = 'KR';

  console.log(`Testing crawler for ${name} #${tag} (${region})...`);

  try {
    const profile = await getSummonerProfile(name, tag, region);
    console.log('Result:', JSON.stringify(profile, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
