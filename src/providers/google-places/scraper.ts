import { chromium, Browser, Page } from 'playwright';
import { LeadProvider } from '../provider.interface';
import { Business, LeadSearchOptions } from '../../types';

export class GooglePlacesScraper implements LeadProvider {
  name = 'google-places';

  async *search(options: LeadSearchOptions): AsyncGenerator<Business, void, unknown> {
    const browser = await chromium.launch({ headless: true });
    
    try {
      const page = await browser.newPage();
      const query = `${options.niche} in ${options.city}, ${options.country}`;
      const url = `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
      
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      
      // Attempt to click accept cookies
      try {
        const acceptButton = page.locator('button:has-text("Accept all")');
        if (await acceptButton.count() > 0) {
          await acceptButton.first().click({ timeout: 3000 });
        }
      } catch (e) {
         // Ignore
      }

      const seenUrls = new Set<string>();
      const placeUrls: string[] = [];
      let noNewItemsCount = 0;

      // Gather URLs
      while (placeUrls.length < (options.maxResults || 20)) {
        const links = await page.locator('a[href*="/maps/place/"]').evaluateAll(elements => {
           return elements.map(el => (el as HTMLAnchorElement).href);
        });

        let newItemsFound = false;
        for (const link of links) {
          const cleanUrl = link.split('?')[0]; 
          if (!seenUrls.has(cleanUrl)) {
            seenUrls.add(cleanUrl);
            placeUrls.push(cleanUrl);
            newItemsFound = true;
            if (options.maxResults && placeUrls.length >= options.maxResults) {
              break;
            }
          }
        }

        if (options.maxResults && placeUrls.length >= options.maxResults) {
          break;
        }

        if (newItemsFound) {
           noNewItemsCount = 0;
        } else {
           noNewItemsCount++;
        }

        if (noNewItemsCount > 5) {
           break; // Stop if we scrolled multiple times and found no new items
        }

        await page.evaluate(() => {
           const feed = document.querySelector('div[role="feed"]');
           if (feed) {
              feed.scrollTop = feed.scrollHeight;
           } else {
              window.scrollBy(0, 1000);
           }
        });
        await page.waitForTimeout(2000);
        
        const endOfList = await page.locator('text="You\'ve reached the end of the list"').count();
        if (endOfList > 0) break;
      }

      // Now scrape each place
      for (const placeUrl of placeUrls) {
         try {
            await page.goto(placeUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
            await page.waitForTimeout(2000); // let it render
            
            const business: Business = { mapsUrl: placeUrl, name: 'Unknown' };
            
            // Name
            const nameEl = page.locator('h1');
            if (await nameEl.count() > 0) business.name = await nameEl.first().innerText();
            
            // Rating
            const ratingEl = page.locator('div.fontDisplayLarge').first();
            if (await ratingEl.count() > 0) {
               const ratingText = await ratingEl.innerText();
               const ratingMatch = ratingText.match(/(\d[\.,]\d)/);
               if (ratingMatch) business.rating = parseFloat(ratingMatch[1].replace(',', '.'));
            }
            
            // Reviews
            const reviewsEl = page.locator('button:has-text("reviews"), button:has-text("review")').first();
            if (await reviewsEl.count() > 0) {
               const txt = await reviewsEl.innerText();
               const match = txt.match(/([\d,\.]+)\s+review/);
               if (match) business.reviews = parseInt(match[1].replace(/[,.]/g, ''), 10);
            }
            
            // Address
            const addrEl = page.locator('button[data-item-id="address"]');
            if (await addrEl.count() > 0) business.address = await addrEl.first().innerText();
            
            // Website
            const webEl = page.locator('a[data-item-id="authority"]');
            if (await webEl.count() > 0) business.website = await webEl.first().getAttribute('href') || undefined;
            
            // Phone
            const phoneEl = page.locator('button[data-item-id^="phone:"]');
            if (await phoneEl.count() > 0) business.phone = await phoneEl.first().innerText();
            
            // Category
            const catEl = page.locator('button[jsaction="pane.rating.category"]');
            if (await catEl.count() > 0) business.category = await catEl.first().innerText();

            // Lat/Lng from URL
            const coordsMatch = placeUrl.match(/!8m2!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
            if (coordsMatch) {
               business.latitude = parseFloat(coordsMatch[1]);
               business.longitude = parseFloat(coordsMatch[2]);
            } else {
               const coordsMatch2 = placeUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
               if (coordsMatch2) {
                  business.latitude = parseFloat(coordsMatch2[1]);
                  business.longitude = parseFloat(coordsMatch2[2]);
               }
            }

            yield business;
         } catch (e) {
            // Ignore error for this specific place and continue
            // Return a partial business so we still get the URL and don't crash
            yield { mapsUrl: placeUrl, name: 'Failed to extract' };
         }
      }

    } finally {
      await browser.close();
    }
  }
}
