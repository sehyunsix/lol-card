require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');

// Minimal copy of crawler logic for testing
async function crawl(name, tag, region) {
  try {
    const regionCode = region.toLowerCase();
    const encodedName = encodeURIComponent(name);
    const encodedTag = encodeURIComponent(tag);
    const url = `https://www.op.gg/summoners/${regionCode}/${encodedName}-${encodedTag}`;

    console.log(`🕷️ Crawling OP.GG: ${url}`);

    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    const $ = cheerio.load(data);
    const ogDescription = $('meta[property="og:description"]').attr('content');
    
    if (!ogDescription) throw new Error('Meta description not found.');

    console.log(`   Meta: ${ogDescription}`);
    
    return { success: true, description: ogDescription };

  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function test() {
  const cases = [
    { name: '배고파급식먹자', tag: 'KR1', region: 'KR' },
    { name: '행복하주김병자', tag: '김병주', region: 'KR' }
  ];

  for (const c of cases) {
    console.log(`\n--- Testing ${c.name} #${c.tag} ---`);
    const result = await crawl(c.name, c.tag, c.region);
    if (result.success) {
        console.log('✅ Success');
    } else {
        console.log(`❌ Failed: ${result.error}`);
    }
  }
}

test();

