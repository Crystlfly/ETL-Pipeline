const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');


function sleep(ms){
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function BooksScrape(url, books) {
    try{
        const customHeaders = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept-Language': 'en-US,en;q=0.9', // Tells the server we prefer English
            'Accept-Encoding': 'gzip, deflate, br' // Tells the server we can handle compressed data (makes it faster!)
        };
        const {data}= await axios.get(url,{headers: customHeaders});
        const $=cheerio.load(data);

        // 3. Select every 'article' with the class 'product_pod'
        $('article.product_pod').each((index, element) => {
            // Extract the title (located inside an <h3> > <a> tag)
            const title = $(element).find('h3 a').attr('title');
            
            // Extract the price (located inside a <p> with class 'price_color')
            const price = $(element).find('.price_color').text();

            // Store the clean data
            books.push({ title, price });
        });
        fs.writeFileSync('books.json', JSON.stringify(books, null, 2));
        const nextPageLink = $('.next a').attr('href');
        if(nextPageLink){
            const nextPageUrl = new URL(nextPageLink, url).href;
            const delay = Math.floor(Math.random() * 2000) + 1000;
            await sleep(delay);
            await BooksScrape(nextPageUrl, books);

        }
    }catch(error){
        console.error(`Error crawling the page: ${error.message}`)
    }
}
const books = [];
BooksScrape('https://books.toscrape.com/', books)
.then(() => {
        console.log("Total books:", books.length);
        // console.log(books);
        
        console.log('Books data has been saved to books.json');
    });