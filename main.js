import fetch from "node-fetch";
import { Actor } from "apify";

await Actor.init();

async function fetchRankings(gender = "men") {
    const results = [];
    const limit = 50;
    let offset = 0;
    let hasMore = true;
    const today = new Date().toISOString().split("T")[0]; // date du jour

    while (hasMore) {
        const url = `https://worldathletics.org/api/rankings/discipline/${gender}/marathon?limit=${limit}&offset=${offset}&date=${today}`;

        console.log(`Fetching: ${url}`);

        const res = await fetch(url);
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const data = await res.json();

        if (!data.items || data.items.length === 0) {
            hasMore = false;
            break;
        }

        results.push(
            ...data.items.map((athlete) => ({
                rank: athlete.rank,
                name: athlete.athleteName,
                country: athlete.countryCode,
                points: athlete.points,
                seasonBest: athlete.sb,
                personalBest: athlete.pb,
            }))
        );

        offset += limit;
    }

    return results;
}

const menRankings = await fetchRankings("men");
const womenRankings = await fetchRankings("women");

await Actor.pushData(menRankings.map(r => ({ gender: "men", ...r })));
await Actor.pushData(womenRankings.map(r => ({ gender: "women", ...r })));

console.log(`Saved ${menRankings.length} men and ${womenRankings.length} women marathon athletes.`);

await Actor.exit();
