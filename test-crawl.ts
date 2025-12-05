const axios = require('axios');
const cheerio = require('cheerio');

async function testCrawl() {
  const gameName = '배고파급식먹자';
  const tagLine = 'KR1';
  const region = 'KR';
  
  try {
    const url = `https://www.deeplol.gg/summoner/${region}/${gameName}-${tagLine}`;

    console.log('Crawling DeepLoL:', url);

    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      }
    });

    const $ = cheerio.load(data);
    
    // DeepLoL usually puts Tier in meta description too?
    const description = $('meta[name="description"]').attr('content');
    console.log('Description:', description);
    
    // Check tier elements
    // DeepLoL structure: .tier-rank
    const tier = $('.tier-rank').text();
    console.log('Tier Class Text:', tier);
    
    // Check summary
    const summary = $('.summary').text();
    console.log('Summary:', summary);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testCrawl();
